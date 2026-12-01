import fs from "node:fs";
import path from "node:path";
import { PROJECTS } from "@/data/portfolio";
import { PortfolioApp } from "@/components/PortfolioApp";

export default function HomePage() {
  const projectsDir = path.join(process.cwd(), "public", "projects");
  const availableImages: Record<string, boolean> = {};

  for (const project of PROJECTS) {
    const filePath = path.join(projectsDir, project.imageFilename);
    availableImages[project.id] = fs.existsSync(filePath);
  }

  return <PortfolioApp availableImages={availableImages} />;
}
