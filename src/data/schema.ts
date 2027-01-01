import { z } from 'zod'

export const sourceSchema = z
  .object({
    kind: z.enum(['quran', 'hadith', 'historical']),
    ref: z.string().min(1),
    grading: z.string().optional(),
  })
  .refine(s => s.kind !== 'hadith' || !!s.grading, { message: 'A hadith needs a grading' })

const sources = z.array(sourceSchema).min(1)

export const parentLinkSchema = z
  .object({
    id: z.string(),
    role: z.enum(['father', 'mother', 'ancestor']),
    certainty: z.enum(['solid', 'dotted']),
    note: z.string().optional(),
    sources,
  })
  .refine(l => l.certainty === 'solid' || !!l.note, { message: 'A dotted link needs a note' })

export const kinLinkSchema = z.object({ id: z.string(), label: z.string(), note: z.string(), sources })

export const personSchema = z
  .object({
    id: z.string().regex(/^[a-z-]+$/),
    kind: z.enum(['prophet', 'forefather', 'family']),
    name: z.string().min(1),
    arabic: z.string().min(1),
    aliases: z.array(z.string()),
    honorific: z.enum(['ﷺ', '(AS)', '(RA)']).optional(),
    order: z.number(),
    parents: z.array(parentLinkSchema),
    spouses: z.array(z.string()),
    kin: z.array(kinLinkSchema),
    placeNote: z.string().optional(),
    short: z.string().min(1),
    sources,
  })
  .refine(p => p.kind !== 'prophet' || p.id === 'adam' || p.parents.length > 0 || !!p.placeNote, {
    message: 'A prophet with no line needs a place note',
  })

export const storySchema = z
  .object({
    id: z.string(),
    status: z.enum(['draft', 'reviewed']),
    reviewer: z.string().optional(),
    meaning: z.object({ text: z.string(), source: sourceSchema }).optional(),
    summary: z.string().min(1),
    sections: z.array(z.object({ title: z.string(), body: z.string(), sources })).min(1),
    verses: z.array(z.string().regex(/^\d+:\d+$/)).min(1),
    lessons: z.array(z.string()).min(1),
  })
  .refine(s => s.status !== 'reviewed' || !!s.reviewer, { message: 'A reviewed story needs a reviewer' })

export type Source = z.infer<typeof sourceSchema>
export type ParentLink = z.infer<typeof parentLinkSchema>
export type KinLink = z.infer<typeof kinLinkSchema>
export type Person = z.infer<typeof personSchema>
export type Story = z.infer<typeof storySchema>
