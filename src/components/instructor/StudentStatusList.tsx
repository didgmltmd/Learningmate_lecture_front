import type { StudentInfo } from '../../types/lecture'
import Badge from '../common/Badge'
import Card from '../common/Card'

interface StudentStatusListProps {
  students: StudentInfo[]
}

function StudentStatusList({ students }: StudentStatusListProps) {
  return (
    <Card>
      <div className="space-y-3">
        {students.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 px-4 py-5 text-sm text-slate-500">
            No students
          </div>
        ) : (
          students.map((student) => (
            <div
              key={student.studentId}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">
                  {student.name}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {student.studentId}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Badge tone={student.connected ? 'blue' : 'gray'}>
                  {student.connected ? '접속' : '오프라인'}
                </Badge>
                <Badge tone={student.submitted ? 'green' : 'amber'}>
                  {student.submitted ? '제출' : '대기'}
                </Badge>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  )
}

export default StudentStatusList
