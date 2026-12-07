'use client'
import { Card, CardBody, CardHeader, CardTitle, Col } from 'react-bootstrap'
import Link from 'next/link'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useGetDashboardStatsQuery } from '@/store/dashboardApi'

const COLUMN_COUNT = 8

// "in_progress" -> "In Progress"
const formatLabel = (value?: string) => (value ? value.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : '-')

const formatDate = (value?: string) => {
  if (!value) return '-'
  const d = new Date(value)
  return isNaN(d.getTime()) ? '-' : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

const statusClass = (status?: string) =>
  status === 'closed'
    ? 'bg-success-subtle text-success'
    : status === 'contacted'
      ? 'bg-info-subtle text-info'
      : status === 'in_progress'
        ? 'bg-primary-subtle text-primary'
        : 'bg-warning-subtle text-warning'

const Conversions = () => {
  const { data, isLoading } = useGetDashboardStatsQuery(undefined, { refetchOnMountOrArgChange: true })
  const latest = data?.enquiries.recent ?? []

  return (
    <Col lg={12}>
      <Card className="card-height-100">
        <CardHeader className="d-flex align-items-center justify-content-between gap-2">
          <CardTitle as={'h4'} className="grow">
            Enquiry List
          </CardTitle>
          <Link href="/enquiries" className="btn btn-sm btn-primary">
            View All
          </Link>
        </CardHeader>
        <CardBody>
          <div className="table-responsive">
            <table className="table table-hover table-bordered align-middle mb-0">
              <thead className="bg-light-subtle">
                <tr>
                  <th className="text-nowrap">Sr. No.</th>
                  <th className="text-nowrap">Full Name</th>
                  <th className="text-nowrap">Company / Business</th>
                  <th className="text-nowrap">Email</th>
                  <th className="text-nowrap">Service</th>
                  <th className="text-nowrap">Language</th>
                  <th className="text-nowrap">Status</th>
                  <th className="text-nowrap">Created At</th>
                </tr>
              </thead>

              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={COLUMN_COUNT} className="text-center py-4">
                      Loading...
                    </td>
                  </tr>
                ) : latest.length > 0 ? (
                  latest.map((item, index) => (
                    <tr key={item._id ?? index}>
                      <td>{index + 1}</td>
                      <td className="text-nowrap">{item.name || '-'}</td>
                      <td>{item.companyName || '-'}</td>
                      <td>{item.email || '-'}</td>
                      <td>{item.service || '-'}</td>
                      <td>{item.language === 'ar' ? 'Arabic' : 'English'}</td>
                      <td>
                        <span className={`badge ${statusClass(item.status)}`}>{formatLabel(item.status)}</span>
                      </td>
                      <td className="text-nowrap">{formatDate(item.createdAt)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={COLUMN_COUNT} className="text-center py-4">
                      <div className="d-flex flex-column align-items-center gap-2">
                        <IconifyIcon icon="solar:inbox-line-linear" />
                        <span>No enquiries found.</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </Col>
  )
}

export default Conversions
