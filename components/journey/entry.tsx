"use client";

import dynamic from "next/dynamic";
import { journey } from "@/content/journey";

export const JourneyRuntime = dynamic(() => import("./runtime"), { ssr: false });
export const MotionToggle = dynamic(() => import("./motion-toggle"), { ssr: false });
export const CourseMotion = dynamic(() => import("./course-motion"), { ssr: false });
export const RaceCountdown = dynamic(() => import("./race-countdown"), { ssr: false });

const gameLoading = () => <p role="status" className="min-h-44 text-muted">{journey.busy}</p>;
export const RaceGame = dynamic(() => import("./race-game"), { ssr: false, loading: gameLoading });
export const QuizGame = dynamic(() => import("./quiz-game"), { ssr: false, loading: gameLoading });
