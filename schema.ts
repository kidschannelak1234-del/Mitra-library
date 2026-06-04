import {
  pgTable,
  serial,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
  json,
  pgEnum,
} from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["student", "admin"]);
export const questionTypeEnum = pgEnum("question_type", ["mcq", "subjective"]);
export const difficultyEnum = pgEnum("difficulty", ["easy", "medium", "hard"]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 150 }).notNull().unique(),
  password: text("password").notNull(),
  role: roleEnum("role").default("student").notNull(),
  avatar: text("avatar"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  lastLogin: timestamp("last_login"),
});

export const classes = pgTable("classes", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull(),
  displayName: varchar("display_name", { length: 100 }).notNull(),
  orderNum: integer("order_num").notNull(),
});

export const subjects = pgTable("subjects", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  icon: varchar("icon", { length: 50 }),
  color: varchar("color", { length: 30 }),
  classId: integer("class_id").references(() => classes.id).notNull(),
});

export const chapters = pgTable("chapters", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  orderNum: integer("order_num").notNull(),
  subjectId: integer("subject_id").references(() => subjects.id).notNull(),
});

export const studyMaterials = pgTable("study_materials", {
  id: serial("id").primaryKey(),
  chapterId: integer("chapter_id").references(() => chapters.id).notNull(),
  notes: text("notes"),
  formulaSheet: text("formula_sheet"),
  summary: text("summary"),
  aiGenerated: boolean("ai_generated").default(false),
  generatedAt: timestamp("generated_at"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  chapterId: integer("chapter_id").references(() => chapters.id).notNull(),
  type: questionTypeEnum("type").notNull(),
  difficulty: difficultyEnum("difficulty").default("medium"),
  questionText: text("question_text").notNull(),
  options: json("options").$type<string[]>(),
  correctAnswer: text("correct_answer").notNull(),
  explanation: text("explanation"),
  isPyq: boolean("is_pyq").default(false),
  pyqYear: integer("pyq_year"),
  aiGenerated: boolean("ai_generated").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userProgress = pgTable("user_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  chapterId: integer("chapter_id").references(() => chapters.id).notNull(),
  completed: boolean("completed").default(false),
  score: integer("score"),
  totalQuestions: integer("total_questions"),
  lastAttempted: timestamp("last_attempted").defaultNow(),
});

export const bookmarks = pgTable("bookmarks", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  chapterId: integer("chapter_id").references(() => chapters.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userStreak = pgTable("user_streak", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull().unique(),
  currentStreak: integer("current_streak").default(0),
  longestStreak: integer("longest_streak").default(0),
  lastStudyDate: timestamp("last_study_date"),
  totalStudyDays: integer("total_study_days").default(0),
});

export const leaderboard = pgTable("leaderboard", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  totalScore: integer("total_score").default(0),
  questionsAttempted: integer("questions_attempted").default(0),
  accuracy: integer("accuracy").default(0),
  rank: integer("rank"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  class: varchar("class", { length: 50 }),
  content: text("content").notNull(),
  rating: integer("rating").default(5),
  avatar: varchar("avatar", { length: 10 }),
  school: varchar("school", { length: 150 }),
  createdAt: timestamp("created_at").defaultNow(),
});
