import { repos } from "./portfolio-data"

export const roles = ["Systems & infrastructure", "Full-stack & web", "AI & data", "Desktop & mobile", "Game development"] as const
export const skills = ["Performance", "Developer tooling", "Machine learning", "Data analysis", "Interface design", "APIs & databases"] as const
export const domains = ["Developer tools", "Finance", "Education", "Productivity", "Games & simulation", "Civic data"] as const

type Classification = {
  title: string
  role: readonly (typeof roles[number])[]
  skill: readonly (typeof skills[number])[]
  domain: readonly (typeof domains[number])[]
}
export type Preferences = { [K in "role" | "skill" | "domain"]: Classification[K][number] | "" }
type ProjectName = typeof repos[number]["name"]

const catalog: Record<ProjectName, Classification> = {
  OpenVM: {
    title: "OpenVM", role: ["Systems & infrastructure", "Full-stack & web"],
    skill: ["Performance", "Interface design"], domain: ["Developer tools", "Games & simulation"],
  },
  Paperly: {
    title: "Paperly", role: ["Desktop & mobile"],
    skill: ["Interface design"], domain: ["Productivity", "Education"],
  },
  "Open Algo": {
    title: "Open Algo", role: ["Full-stack & web"],
    skill: ["APIs & databases", "Interface design"], domain: ["Education"],
  },
  BugParcel: {
    title: "BugParcel", role: ["Systems & infrastructure"],
    skill: ["Developer tooling"], domain: ["Developer tools"],
  },
  QuantCache: {
    title: "QuantCache", role: ["Systems & infrastructure", "AI & data"],
    skill: ["Performance", "Data analysis"], domain: ["Finance"],
  },
  Metropolis: {
    title: "Metropolis", role: ["Game development"],
    skill: ["Interface design"], domain: ["Games & simulation"],
  },
  StudentPerformancePredictor: {
    title: "Student Performance Predictor", role: ["AI & data"],
    skill: ["Machine learning", "Data analysis"], domain: ["Education"],
  },
  ChatBot: {
    title: "ChatBot", role: ["AI & data", "Desktop & mobile"],
    skill: ["Machine learning", "Interface design"], domain: ["Productivity"],
  },
  askdocs: {
    title: "AskDocs", role: ["Systems & infrastructure"],
    skill: ["Developer tooling", "Interface design"], domain: ["Education", "Developer tools"],
  },
  StockSnap: {
    title: "StockSnap", role: ["Full-stack & web"],
    skill: ["Interface design"], domain: ["Finance"],
  },
  finfreedom: {
    title: "FinFreedom", role: ["Full-stack & web", "AI & data"],
    skill: ["Machine learning", "APIs & databases", "Data analysis"], domain: ["Finance"],
  },
  photosandroidapp: {
    title: "Photos for Android", role: ["Desktop & mobile"],
    skill: ["Interface design"], domain: ["Productivity"],
  },
  BookManagementSys: {
    title: "Book Management System", role: ["Desktop & mobile"],
    skill: ["APIs & databases"], domain: ["Productivity"],
  },
  "immigration-trends-plainsboro": {
    title: "Plainsboro Immigration Trends", role: ["AI & data", "Full-stack & web"],
    skill: ["Data analysis"], domain: ["Civic data"],
  },
  penscribe: {
    title: "Penscribe", role: ["Desktop & mobile", "AI & data"],
    skill: ["Machine learning", "Performance"], domain: ["Productivity"],
  },
}

export const projects = repos.map(repo => ({ repo, ...catalog[repo.name] }))

// Prioritize the hiring role, then technical skill, then subject area.
// Stable sorting preserves portfolio order for ties.
export function recommend(answers: Preferences) {
  const weights = { role: 4, skill: 3, domain: 2 }
  return projects.map(project => {
    const reasons: string[] = []
    let score = 0
    for (const key of ["role", "skill", "domain"] as const) {
      const answer = answers[key]
      if (answer && project[key].some(tag => tag === answer)) {
        reasons.push(answer)
        score += weights[key]
      }
    }
    return { ...project, score, reasons }
  }).filter(project => project.score > 0).sort((a, b) => b.score - a.score).slice(0, 3)
}
