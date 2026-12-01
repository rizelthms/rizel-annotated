/** The rules of the CODHAS demo: who may see and do what. No DOM in here. */

export type Role = 'field' | 'coordinator' | 'admin'
export type Status = 'open' | 'in mediation' | 'closed'

export interface Case {
  id: string
  category: string
  province: string
  person: string
  status: Status
  mine: boolean
  synced: boolean
}

/** What each role may see or do. The UI only ever asks this table. */
export const can: Record<Role, { seeAllNames: boolean; changeStatus: boolean; report: boolean; label: string }> = {
  field: { seeAllNames: false, changeStatus: false, report: false, label: 'Field officer' },
  coordinator: { seeAllNames: true, changeStatus: true, report: false, label: 'Coordinator' },
  admin: { seeAllNames: true, changeStatus: true, report: true, label: 'Admin' },
}

export const CATEGORIES = ['Land dispute', 'Detention', 'Threats', 'Mediation request']
export const PROVINCES = ['North Kivu', 'South Kivu', 'Ituri', 'Tanganyika']
export const NEXT: Record<Status, Status> = { open: 'in mediation', 'in mediation': 'closed', closed: 'open' }

/** A field officer only sees names on cases they filed themselves. */
export const canSeeName = (role: Role, c: Pick<Case, 'mine'>) => can[role].seeAllNames || c.mine

/** Cases per category, in a fixed order, for the admin report. */
export const countByCategory = (cases: Pick<Case, 'category'>[]) =>
  CATEGORIES.map((cat) => [cat, cases.filter((c) => c.category === cat).length] as const)
