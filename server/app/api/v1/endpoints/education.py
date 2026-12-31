import secrets
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppError, api_ok
from app.core.permissions import get_current_user, require_roles
from app.database.base import utcnow
from app.database.connection import get_db
from app.models.achievement import UserXp, XpLedger
from app.models.exam import Exam, ExamAttempt, Question
from app.models.laboratory import LabSession
from app.models.notification import Bookmark, LearningMaterial, Notification
from app.models.school import Classroom, ClassroomMember
from app.models.user import User, UserRole
from app.services.auth_service import serialize_user

router = APIRouter(tags=["Student, Exams, Olympiad, Library, Teacher LMS & Gamification"])


async def _award_xp_once(db: AsyncSession, user_id, action_key: str, amount: int) -> int:
    exists = (
        await db.execute(select(XpLedger).where(XpLedger.user_id == user_id, XpLedger.action_key == action_key))
    ).scalar_one_or_none()
    if exists:
        return 0
    db.add(XpLedger(user_id=user_id, action_key=action_key, amount=amount))
    xp = (await db.execute(select(UserXp).where(UserXp.user_id == user_id))).scalar_one_or_none()
    if not xp:
        xp = UserXp(user_id=user_id, total_xp=amount, level=1 + amount // 250, streak_days=1)
        db.add(xp)
    else:
        xp.total_xp += amount
        xp.level = 1 + xp.total_xp // 250
    await db.flush()
    return amount


# ───────────── Student Dashboard ─────────────


class ProfileUpdateBody(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=160)
    phone: str | None = Field(default=None, max_length=32)


@router.get("/student/dashboard")
async def student_dashboard(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    xp = (await db.execute(select(UserXp).where(UserXp.user_id == user.id))).scalar_one_or_none()
    exams_done = (await db.execute(select(func.count(ExamAttempt.id)).where(ExamAttempt.user_id == user.id, ExamAttempt.completed.is_(True)))).scalar_one()
    labs_done = (await db.execute(select(func.count(LabSession.id)).where(LabSession.user_id == user.id, LabSession.status == "completed"))).scalar_one()
    return api_ok(
        {
            "user": serialize_user(user),
            "xp": xp.total_xp if xp else 0,
            "level": xp.level if xp else 1,
            "streak_days": xp.streak_days if xp else 1,
            "exams_completed": exams_done,
            "labs_completed": labs_done,
            "recommendations": [
                {"title": "Stexiometriya va cheklovchi reagent", "path": "/tools"},
                {"title": "DTM/BMB vaqtli mock imtihon", "path": "/quizzes"},
                {"title": "Kislota-asos titrlash simulyatsiyasi", "path": "/tools"},
            ],
        }
    )


@router.get("/student/profile")
async def student_profile(user: User = Depends(get_current_user)):
    return api_ok({"user": serialize_user(user)})


@router.put("/student/profile")
async def update_student_profile(body: ProfileUpdateBody, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    if body.full_name:
        user.full_name = body.full_name.strip()
    if body.phone is not None:
        user.phone = body.phone.strip() or None
    await db.flush()
    return api_ok({"user": serialize_user(user)}, message="Profil yangilandi")


# ───────────── Exams (DTM / BMB / Milliy Sertifikat / Olympiad) ─────────────


class ExamSubmitBody(BaseModel):
    attempt_id: str
    answers: dict[str, int]


@router.get("/exams")
async def list_exams(track: str | None = None, db: AsyncSession = Depends(get_db)):
    stmt = select(Exam)
    if track:
        stmt = stmt.where(Exam.track == track)
    rows = (await db.execute(stmt)).scalars().all()
    return api_ok([{"id": str(e.id), "title": e.title, "track": e.track, "time_limit_minutes": e.time_limit_minutes, "question_count": len(e.question_ids)} for e in rows])


@router.post("/exams/{exam_id}/start")
async def start_exam(exam_id: str, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    exam = (await db.execute(select(Exam).where(Exam.id == exam_id))).scalar_one_or_none()
    if not exam:
        raise AppError("Imtihon topilmadi", status_code=404)
    attempt = ExamAttempt(exam_id=exam.id, user_id=user.id, started_at=utcnow(), total_questions=len(exam.question_ids))
    db.add(attempt)
    await db.flush()
    return api_ok({"attempt_id": str(attempt.id), "exam_id": str(exam.id), "time_limit_minutes": exam.time_limit_minutes}, status_code=201)


@router.post("/exams/{exam_id}/submit")
async def submit_exam(exam_id: str, body: ExamSubmitBody, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    attempt = (
        await db.execute(select(ExamAttempt).where(ExamAttempt.id == body.attempt_id, ExamAttempt.user_id == user.id))
    ).scalar_one_or_none()
    if not attempt:
        raise AppError("Imtihon urinishi topilmadi", status_code=404)
    if attempt.completed:
        raise AppError("Bu imtihon allaqachon yakunlangan", status_code=400)

    q_ids = list(body.answers.keys())
    questions = (await db.execute(select(Question).where(Question.id.in_(q_ids)))).scalars().all() if q_ids else []
    q_map = {str(q.id): q for q in questions}

    correct = sum(1 for qid, picked in body.answers.items() if qid in q_map and q_map[qid].correct_index == picked)
    total = max(len(questions), attempt.total_questions, 1)
    score = round((correct / total) * 100)

    attempt.answers_json = body.answers
    attempt.correct_count = correct
    attempt.total_questions = total
    attempt.score_percent = score
    attempt.submitted_at = utcnow()
    attempt.completed = True

    xp_earned = await _award_xp_once(db, user.id, f"exam:{attempt.id}", max(10, score // 2))
    await db.flush()
    return api_ok({"attempt_id": str(attempt.id), "correct": correct, "total": total, "score_percent": score, "xp_earned": xp_earned})


@router.get("/exams/results")
async def exam_results(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(ExamAttempt).where(ExamAttempt.user_id == user.id).order_by(ExamAttempt.created_at.desc()).limit(30))).scalars().all()
    return api_ok([{"id": str(a.id), "exam_id": str(a.exam_id), "score_percent": a.score_percent, "completed": a.completed} for a in rows])


@router.get("/olympiad/contests")
async def olympiad_contests(db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(Exam).where(Exam.track == "olympiad"))).scalars().all()
    return api_ok([{"id": str(e.id), "title": e.title, "time_limit_minutes": e.time_limit_minutes} for e in rows])


@router.get("/olympiad/leaderboard")
@router.get("/gamification/leaderboard")
async def leaderboard(db: AsyncSession = Depends(get_db)):
    rows = (
        await db.execute(
            select(User.username, User.full_name, UserXp.total_xp, UserXp.level)
            .join(UserXp, UserXp.user_id == User.id)
            .order_by(UserXp.total_xp.desc())
            .limit(25)
        )
    ).all()
    return api_ok(
        [{"rank": idx + 1, "username": r[0], "full_name": r[1], "total_xp": r[2], "level": r[3]} for idx, r in enumerate(rows)]
    )


# ───────────── Library & Notifications ─────────────


@router.get("/library/materials")
async def library_materials(category: str | None = None, db: AsyncSession = Depends(get_db)):
    stmt = select(LearningMaterial)
    if category:
        stmt = stmt.where(LearningMaterial.category == category)
    rows = (await db.execute(stmt)).scalars().all()
    return api_ok([{"id": str(m.id), "title": m.title, "category": m.category, "grade": m.grade, "description": m.description} for m in rows])


@router.get("/notifications")
async def list_notifications(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(Notification).where(Notification.user_id == user.id).order_by(Notification.created_at.desc()).limit(30))).scalars().all()
    return api_ok([{"id": str(n.id), "title": n.title, "body": n.body, "is_read": n.is_read, "created_at": n.created_at.isoformat()} for n in rows])


@router.post("/notifications/read-all")
async def read_all_notifications(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(Notification).where(Notification.user_id == user.id, Notification.is_read.is_(False)))).scalars().all()
    for n in rows:
        n.is_read = True
    await db.flush()
    return api_ok({"marked_read": len(rows)})


# ───────────── Teacher LMS ─────────────


class ClassroomCreateBody(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    grade: str = "9-sinf"
    description: str | None = None


@router.get("/teacher/classes")
async def teacher_classes(
    teacher: User = Depends(require_roles(UserRole.TEACHER, UserRole.SCHOOL_ADMIN, UserRole.SUPER_ADMIN)),
    db: AsyncSession = Depends(get_db),
):
    rows = (await db.execute(select(Classroom).where(Classroom.teacher_id == teacher.id))).scalars().all()
    return api_ok([{"id": str(c.id), "name": c.name, "grade": c.grade, "join_code": c.join_code} for c in rows])


@router.post("/teacher/classes")
async def create_classroom(
    body: ClassroomCreateBody,
    teacher: User = Depends(require_roles(UserRole.TEACHER, UserRole.SCHOOL_ADMIN, UserRole.SUPER_ADMIN)),
    db: AsyncSession = Depends(get_db),
):
    code = secrets.token_hex(3).upper()
    cls = Classroom(teacher_id=teacher.id, name=body.name, grade=body.grade, join_code=code, description=body.description)
    db.add(cls)
    await db.flush()
    return api_ok({"id": str(cls.id), "name": cls.name, "join_code": cls.join_code}, status_code=201)


@router.post("/student/classes/join")
async def join_classroom(code: str = Query(..., min_length=4), user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    cls = (await db.execute(select(Classroom).where(Classroom.join_code == code.strip().upper()))).scalar_one_or_none()
    if not cls:
        raise AppError("Sinf kodi topilmadi", status_code=404)
    exists = (await db.execute(select(ClassroomMember).where(ClassroomMember.classroom_id == cls.id, ClassroomMember.student_id == user.id))).scalar_one_or_none()
    if not exists:
        db.add(ClassroomMember(classroom_id=cls.id, student_id=user.id))
        await db.flush()
    return api_ok({"classroom_id": str(cls.id), "name": cls.name}, message="Sinfga qo‘shildingiz")
