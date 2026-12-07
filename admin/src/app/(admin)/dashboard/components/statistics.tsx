'use client'

import { ApexOptions } from 'apexcharts'
import dynamic from 'next/dynamic'
import { Card, CardBody, CardHeader, CardTitle, Col } from 'react-bootstrap'
import { useGetDashboardStatsQuery } from '@/store/dashboardApi'

// Load Apex only in the browser
const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false })

const CHART_HEIGHT = 300

const STATUS_LIST = [
  { key: 'new', label: 'New', color: '#0d6efd' },
  { key: 'contacted', label: 'Contacted', color: '#0dcaf0' },
  { key: 'in_progress', label: 'In Progress', color: '#f9b931' },
  { key: 'closed', label: 'Closed', color: '#198754' },
] as const

const LANGUAGE_LABEL: Record<string, string> = { en: 'English', ar: 'Arabic' }

const TopList = ({ title, rows, color, loading }: { title: string; rows: { label: string; count: number }[]; color: string; loading: boolean }) => {
  const max = Math.max(1, ...rows.map((r) => r.count))
  return (
    <Card className="card-height-100">
      <CardHeader>
        <CardTitle as="h4">{title}</CardTitle>
      </CardHeader>
      <CardBody>
        {loading ? (
          <div className="text-center text-muted py-4">Loading...</div>
        ) : rows.length === 0 ? (
          <div className="text-center text-muted py-4">No data yet.</div>
        ) : (
          rows.map(({ label, count }) => (
            <div key={label} className="mb-3">
              <div className="d-flex justify-content-between mb-1">
                <span className="text-truncate pe-2">{label}</span>
                <span className="fw-semibold">{count}</span>
              </div>
              <div className="progress" style={{ height: 6 }}>
                <div className="progress-bar" role="progressbar" style={{ width: `${(count / max) * 100}%`, backgroundColor: color }} />
              </div>
            </div>
          ))
        )}
      </CardBody>
    </Card>
  )
}

const Statistics = () => {
  const { data, isLoading } = useGetDashboardStatsQuery(undefined, { refetchOnMountOrArgChange: true })
  const enq = data?.enquiries

  const monthly = enq?.monthly ?? []
  const counts = monthly.map((m) => m.count)
  const yMax = Math.max(4, ...counts) + 1

  const statusCounts = STATUS_LIST.map((s) => enq?.byStatus?.[s.key] ?? 0)
  const statusTotal = statusCounts.reduce((a, b) => a + b, 0)

  const barOptions: ApexOptions = {
    chart: { type: 'bar', toolbar: { show: false }, animations: { enabled: false } },
    plotOptions: { bar: { columnWidth: '45%', borderRadius: 3 } },
    dataLabels: { enabled: false },
    xaxis: { categories: monthly.map((m) => m.label), axisTicks: { show: false }, axisBorder: { show: false } },
    yaxis: { min: 0, max: yMax, tickAmount: Math.min(yMax, 6), labels: { formatter: (v) => Math.round(v).toString() } },
    grid: { strokeDashArray: 3, xaxis: { lines: { show: false } } },
    legend: { show: false },
    colors: ['#ff6c2f'],
    noData: { text: 'No data' },
  }

  const donutOptions: ApexOptions = {
    chart: { type: 'donut', animations: { enabled: false } },
    labels: STATUS_LIST.map((s) => s.label),
    colors: STATUS_LIST.map((s) => s.color),
    legend: { position: 'bottom', markers: { size: 6 } },
    dataLabels: { enabled: true },
    plotOptions: {
      pie: { donut: { size: '68%', labels: { show: true, total: { show: true, label: 'Total', formatter: () => String(statusTotal) } } } },
    },
  }

  const topServices = (enq?.topServices ?? []).map((s) => ({ label: s.name, count: s.count }))
  const languages = Object.entries(enq?.byLanguage ?? {})
    .filter(([, c]) => c > 0)
    .map(([k, c]) => ({ label: LANGUAGE_LABEL[k] ?? k, count: c }))

  return (
    <>
      <Col xl={8}>
        <Card className="card-height-100">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <CardTitle as="h4">Enquiries – Last 12 Months</CardTitle>
              {enq && (
                <span className="text-muted small">
                  This month: <b>{enq.thisMonth}</b> · Last month: <b>{enq.lastMonth}</b>
                </span>
              )}
            </div>

            <div dir="ltr" style={{ minHeight: CHART_HEIGHT, width: '100%' }}>
              {isLoading ? (
                <div className="d-flex align-items-center justify-content-center" style={{ height: CHART_HEIGHT }}>
                  Loading...
                </div>
              ) : (
                <ReactApexChart
                  key={counts.join(',')}
                  options={barOptions}
                  series={[{ name: 'Enquiries', data: counts }]}
                  height={CHART_HEIGHT}
                  width="100%"
                  type="bar"
                />
              )}
            </div>
          </CardBody>
        </Card>
      </Col>

      <Col xl={4}>
        <Card className="card-height-100">
          <CardBody>
            <CardTitle as="h4" className="mb-2">
              Enquiry Status
            </CardTitle>

            <div dir="ltr" style={{ minHeight: CHART_HEIGHT }}>
              {isLoading ? (
                <div className="d-flex align-items-center justify-content-center" style={{ height: CHART_HEIGHT }}>
                  Loading...
                </div>
              ) : statusTotal === 0 ? (
                <div className="d-flex align-items-center justify-content-center text-muted" style={{ height: CHART_HEIGHT }}>
                  No enquiries yet.
                </div>
              ) : (
                <ReactApexChart
                  key={statusCounts.join(',')}
                  options={donutOptions}
                  series={statusCounts}
                  height={CHART_HEIGHT}
                  width="100%"
                  type="donut"
                />
              )}
            </div>
          </CardBody>
        </Card>
      </Col>

      <Col md={6}>
        <TopList title="Top Requested Services" rows={topServices} color="#ff6c2f" loading={isLoading} />
      </Col>

      <Col md={6}>
        <TopList title="Enquiries by Language" rows={languages} color="#198754" loading={isLoading} />
      </Col>
    </>
  )
}

export default Statistics
