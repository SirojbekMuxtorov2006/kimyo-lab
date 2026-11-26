"use client";

import * as React from "react";
import {
  AtomIcon,
  BookOpenIcon,
  CalculatorIcon,
  DropletsIcon,
  FlaskConicalIcon,
  GraduationCapIcon,
  ScaleIcon,
  SparklesIcon,
  TablePropertiesIcon,
  WindIcon,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MolarMassTool } from "./molar-mass-tool";
import { EquationBalancerTool } from "./equation-balancer-tool";
import { SolubilityTableTool } from "./solubility-table-tool";
import { SolutionCalcTool } from "./solution-calc-tool";
import { ChemistryQuizTool } from "./chemistry-quiz-tool";
import { SubstancesEncyclopediaTool } from "./substances-encyclopedia-tool";
import { AcademyHubTool } from "./academy-hub-tool";
import { ReactionEncyclopediaTool } from "./reaction-encyclopedia-tool";
import { OrganicStudioTool } from "./organic-studio-tool";
import { AnalyticalLabTool } from "./analytical-lab-tool";
import { StoichiometryGasTool } from "./stoichiometry-gas-tool";

export function ToolsHub() {
  return (
    <div className="space-y-8">
      <Tabs defaultValue="balancer" className="w-full">
        {/* Navigation Bar with colorful icons — horizontally scrollable on narrow mobile screens */}
        <div className="flex justify-start overflow-x-auto pb-2 sm:justify-center">
          <TabsList className="flex h-auto w-max max-w-none flex-nowrap gap-1 rounded-2xl border border-border/80 bg-card p-1.5 shadow-card sm:w-auto sm:max-w-full sm:flex-wrap sm:justify-center">
            <TabsTrigger
              value="balancer"
              className="gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
            >
              <ScaleIcon className="size-4" />
              <span>Tenglama Balanslagich</span>
            </TabsTrigger>
            <TabsTrigger
              value="molarmass"
              className="gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
            >
              <CalculatorIcon className="size-4" />
              <span>Molar Massa (Mr)</span>
            </TabsTrigger>
            <TabsTrigger
              value="solubility"
              className="gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
            >
              <TablePropertiesIcon className="size-4" />
              <span>Eruvchanlik Jadvali</span>
            </TabsTrigger>
            <TabsTrigger
              value="solutions"
              className="gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
            >
              <DropletsIcon className="size-4" />
              <span>Eritmalar & pH</span>
            </TabsTrigger>
            <TabsTrigger
              value="encyclopedia"
              className="gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
            >
              <FlaskConicalIcon className="size-4" />
              <span>Moddalar, Orbitallar & Gazlar</span>
            </TabsTrigger>
            <TabsTrigger
              value="academy"
              className="gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
            >
              <BookOpenIcon className="size-4" />
              <span>Akademiya, Kitoblar & Lug‘at</span>
            </TabsTrigger>
            <TabsTrigger
              value="quiz"
              className="gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
            >
              <GraduationCapIcon className="size-4" />
              <span>DTM & Xatolar Daftari</span>
            </TabsTrigger>
            <TabsTrigger
              value="reactions"
              className="gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
            >
              <BookOpenIcon className="size-4" />
              <span>Reaksiyalar Ensiklopediyasi</span>
            </TabsTrigger>
            <TabsTrigger
              value="organic"
              className="gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm data-[state=active]:bg-violet-600 data-[state=active]:text-white font-medium"
            >
              <SparklesIcon className="size-4" />
              <span>Organik Studiya</span>
            </TabsTrigger>
            <TabsTrigger
              value="analytical"
              className="gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm data-[state=active]:bg-cyan-600 data-[state=active]:text-white font-medium"
            >
              <AtomIcon className="size-4" />
              <span>Analitik Titrlash</span>
            </TabsTrigger>
            <TabsTrigger
              value="stoich"
              className="gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm data-[state=active]:bg-emerald-600 data-[state=active]:text-white font-medium"
            >
              <WindIcon className="size-4" />
              <span>Stexiometriya & Gazlar</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab contents */}
        <div className="pt-6">
          <TabsContent value="balancer" className="outline-none">
            <EquationBalancerTool />
          </TabsContent>
          <TabsContent value="molarmass" className="outline-none">
            <MolarMassTool />
          </TabsContent>
          <TabsContent value="solubility" className="outline-none">
            <SolubilityTableTool />
          </TabsContent>
          <TabsContent value="solutions" className="outline-none">
            <SolutionCalcTool />
          </TabsContent>
          <TabsContent value="encyclopedia" className="outline-none">
            <SubstancesEncyclopediaTool />
          </TabsContent>
          <TabsContent value="academy" className="outline-none">
            <AcademyHubTool />
          </TabsContent>
          <TabsContent value="quiz" className="outline-none">
            <ChemistryQuizTool />
          </TabsContent>
          <TabsContent value="reactions" className="outline-none">
            <ReactionEncyclopediaTool />
          </TabsContent>
          <TabsContent value="organic" className="outline-none">
            <OrganicStudioTool />
          </TabsContent>
          <TabsContent value="analytical" className="outline-none">
            <AnalyticalLabTool />
          </TabsContent>
          <TabsContent value="stoich" className="outline-none">
            <StoichiometryGasTool />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
