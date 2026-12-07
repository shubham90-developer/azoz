'use client'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { Card, CardBody, Col, Row } from 'react-bootstrap'
import { stateData } from '../data'
import { StatType } from '../types'
import { useGetDashboardStatsQuery } from '@/store/dashboardApi'

const StatsCard = ({ amount, icon, name, bg }: StatType) => (
  <Col md={4}>
    <Card className="overflow-hidden border-1" style={{ backgroundColor: bg }}>
      <CardBody>
        <Row className="align-items-center">
          <Col xs={5}>
            <div className="avatar-md bg-white bg-opacity-75 rounded flex-centered">
              <IconifyIcon icon={icon} className="fs-24" />
            </div>
          </Col>
          <Col xs={7} className="text-end">
            <p className="text-dark mb-1 text-truncate">{name}</p>
            <h4 className="text-dark mt-1 mb-0">{amount}</h4>
          </Col>
        </Row>
      </CardBody>
    </Card>
  </Col>
)

const Stats = () => {
  const { data, isLoading } = useGetDashboardStatsQuery(undefined, { refetchOnMountOrArgChange: true })

  const fmt = (n?: number) => (isLoading ? '...' : (n ?? 0).toLocaleString())

  // Same icons / colours as before (data.ts), values now come from the API
  const values = [
    { name: 'Total Enquiries', amount: fmt(data?.enquiries.total) },
    { name: 'New Enquiries', amount: fmt(data?.enquiries.byStatus?.new) },
    { name: 'Total Services', amount: fmt(data?.content.services) },
  ]

  const cards = stateData.map((item, i) => ({ ...item, ...values[i] }))

  return (
    <Col xxl={12}>
      <Row>
        <Col xs={12}>
          <div className="alert alert-primary text-truncate mb-3" role="alert">
            👋 Welcome to the Dashboard
          </div>
        </Col>
        {cards.map((item, idx) => (
          <StatsCard key={idx} {...item} />
        ))}
      </Row>
    </Col>
  )
}

export default Stats
