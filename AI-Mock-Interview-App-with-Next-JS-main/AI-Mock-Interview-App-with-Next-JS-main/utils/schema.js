import { pgTable, serial, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";

export const MockInterview=pgTable('MockInterview',{
    id:serial('id').primaryKey(),
    jsonMockResp:text('jsonmockresp').notNull(),
    jobPosition:varchar('jobposition').notNull(),
    jobDesc:varchar('jobdesc').notNull(),
    jobExperience:varchar('jobexperience').notNull(),
    createdBy:varchar('createdby').notNull(),
    createdAt:varchar('createdat'),
    mockId:varchar('mockid').notNull()
})

export const UserAnswer = pgTable('userAnswer',{
    id:serial('id').primaryKey(),
    mockIdRef:varchar('mockidref').notNull(),
    question:varchar('question').notNull(),
    correctAns:text('correctans'),
    userAns:text('userans'),
    feedback:text('feedback'),
    rating:varchar('rating'),
    userEmail:varchar('useremail'),
    createdAt:varchar('createdat')
})

export const UserProfile = pgTable('userProfile',{
    id:serial('id').primaryKey(),
    name:varchar('name', { length: 255 }).notNull(),
    email:varchar('email', { length: 255 }).notNull().unique(),
    bio:text('bio'),
    skills:text('skills'),
    experience:integer('experience'),
    isActive:boolean('isActive').default(true),
    createdAt:timestamp('createdAt').defaultNow(),
    updatedAt:timestamp('updatedAt').defaultNow()
})