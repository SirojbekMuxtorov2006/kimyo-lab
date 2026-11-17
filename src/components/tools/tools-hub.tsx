"use client";

import * as React from "react";
import {
  CalculatorIcon,
  ScaleIcon,
  TablePropertiesIcon,
  DropletsIcon,
  GraduationCapIcon,
  SparklesIcon,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MolarMassTool } from "./molar-mass-tool";
import { EquationBalancerTool } from "./equation-balancer-tool";
import { SolubilityTableTool } from "./solubility-table-tool";
import { SolutionCalcTool } from "./solution-calc-tool";
import { ChemistryQuizTool } from "./chemistry-quiz-tool";

export function ToolsHub() {
  return (
    <div className="space-y-8">
      <Tabs defaultValue="balancer" className="w-full">
        {/* Navigation Bar with colorful icons */}
        <div className="flex justify-center pb-2">
          <TabsList className="h-auto p-1.5 bg-card border border-border/80 shadow-card rounded-2xl flex flex-wrap gap-1 max-w-full justify-center">
            <TabsTrigger
              value="balancer"
              className="gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
            >
              <ScaleIcon className="size-4" />
              <span>Tenglama Balanslagich</span>
            </TabsTrigger>
            <TabsTrigger
              value="molarmass"
              className="gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
            >
              <CalculatorIcon className="size-4" />
              <span>Molar Massa (Mr)</span>
            </TabsTrigger>
            <TabsTrigger
              value="solubility"
              className="gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
            >
              <TablePropertiesIcon className="size-4" />
              <span>Eruvchanlik Jadvali</span>
            </TabsTrigger>
            <TabsTrigger
              value="solutions"
              className="gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
            >
              <DropletsIcon className="size-4" />
              <span>Eritmalar & pH</span>
            </TabsTrigger>
            <TabsTrigger
              value="quiz"
              className="gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
            >
              <GraduationCapIcon className="size-4" />
              <span>DTM Test Trenajyori</span>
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
          <TabsContent value="quiz" className="outline-none">
            <ChemistryQuizTool />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
