import type { StudentInfo } from '../../types/lecture'
import Card from '../common/Card'

interface SubmissionSummaryProps {
  students: StudentInfo[]
  allSubmitted: boolean
}

function SubmissionSummary({
  students,
  allSubmitted,
}: SubmissionSummaryProps) {
  const submittedStudents = students.filter((student) => student.submitted)
  const pendingStudents = students.filter((student) => !student.submitted)

  return (
    <Card
      className={allSubmitted ? 'border-emerald-200 bg-emerald-50/70' : undefined}
    >
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-2xl bg-slate-50 px-3 py-4">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-500">
            Total
          </p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">
            {students.length}
          </p>
        </div>
        <div className="rounded-2xl bg-blue-50 px-3 py-4">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-blue-700">
            Done
          </p>
          <p className="mt-2 text-3xl font-semibold text-blue-900">
            {submittedStudents.length}
          </p>
        </div>
        <div className="rounded-2xl bg-amber-50 px-3 py-4">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-amber-700">
            Left
          </p>
          <p className="mt-2 text-3xl font-semibold text-amber-900">
            {pendingStudents.length}
          </p>
        </div>
      </div>
    </Card>
  )
}

export default SubmissionSummary
