import { and, desc, eq, sql } from 'drizzle-orm'
import type { DbContext } from '../../config/database'
import { coursesTable, usersTable } from '../../config/schema'
import { createId } from '../../shared/id'
import { nowIso } from '../../shared/time'
import type { Course } from './courses.types'

export function createCourseRepository(db: DbContext) {
  return {
    create(input: { instructorId: string; title: string; description: string; price: number }): Course {
      const row: Course = {
        id: createId(),
        instructorId: input.instructorId,
        title: input.title,
        description: input.description,
        price: input.price,
        status: 'draft',
        createdAt: nowIso()
      }
      db.orm.insert(coursesTable).values(row).run()
      return row
    },
    listPublished(): Course[] {
      return db.orm
        .select({
          id: coursesTable.id,
          instructorId: coursesTable.instructorId,
          instructorName: sql<string>`trim(coalesce(${usersTable.firstName}, '') || ' ' || coalesce(${usersTable.lastName}, ''))`,
          title: coursesTable.title,
          description: coursesTable.description,
          price: coursesTable.price,
          status: coursesTable.status,
          createdAt: coursesTable.createdAt
        })
        .from(coursesTable)
        .innerJoin(usersTable, eq(coursesTable.instructorId, usersTable.id))
        .where(eq(coursesTable.status, 'published'))
        .all()
    },
    listByInstructor(instructorId: string): Course[] {
      return db.orm
        .select({
          id: coursesTable.id,
          instructorId: coursesTable.instructorId,
          instructorName: sql<string>`trim(coalesce(${usersTable.firstName}, '') || ' ' || coalesce(${usersTable.lastName}, ''))`,
          title: coursesTable.title,
          description: coursesTable.description,
          price: coursesTable.price,
          status: coursesTable.status,
          createdAt: coursesTable.createdAt
        })
        .from(coursesTable)
        .innerJoin(usersTable, eq(coursesTable.instructorId, usersTable.id))
        .where(eq(coursesTable.instructorId, instructorId))
        .orderBy(desc(coursesTable.createdAt))
        .all()
    },
    findById(id: string): Course | undefined {
      return db.orm.select().from(coursesTable).where(eq(coursesTable.id, id)).get()
    },
    findPublishedById(id: string): Course | undefined {
      return db.orm
        .select({
          id: coursesTable.id,
          instructorId: coursesTable.instructorId,
          instructorName: sql<string>`trim(coalesce(${usersTable.firstName}, '') || ' ' || coalesce(${usersTable.lastName}, ''))`,
          title: coursesTable.title,
          description: coursesTable.description,
          price: coursesTable.price,
          status: coursesTable.status,
          createdAt: coursesTable.createdAt
        })
        .from(coursesTable)
        .innerJoin(usersTable, eq(coursesTable.instructorId, usersTable.id))
        .where(and(eq(coursesTable.id, id), eq(coursesTable.status, 'published')))
        .get()
    },
    update(id: string, data: Partial<Pick<Course, 'title' | 'description' | 'price' | 'status'>>): Course {
      db.orm.update(coursesTable).set(data).where(eq(coursesTable.id, id)).run()
      return db.orm.select().from(coursesTable).where(eq(coursesTable.id, id)).get()!
    }
  }
}

export type CourseRepository = ReturnType<typeof createCourseRepository>
