'use client'

import Link from 'next/link'
import { Alert, Badge, Button, Card, Col, Row, Spinner, Table } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useGetQuotationEnquiriesQuery } from '@/store/contactPageApi'
import { useGetAdminServicesQuery } from '@/store/servicesApi'
import { useGetAdminProjectsQuery } from '@/store/projectsApi'
import { useGetDynamicInsightsQuery } from '@/store/insightsApi'
import { useGetHomeFaqQuery } from '@/store/homeFaqApi'
import { useGetTrustedClientsQuery } from '@/store/trustedClientsApi'
import { useGetAdminTestimonialsContentQuery } from '@/store/testimonialsContentApi'
import { useGetAdminCareersContentQuery } from '@/store/careersContentApi'
import { useGetCareerApplicationsQuery } from '@/store/careerApplicationsApi'
import { useGetAdminGalleryItemsContentQuery } from '@/store/galleryContentApi'

const options = { refetchOnMountOrArgChange: true, pollingInterval: 60000 }
type QueryState = { isLoading: boolean; isError: boolean; isFetching: boolean }
type Metric = { label: string; value?: number; query: QueryState; href: string; icon: string; color: string }

const MetricCard = ({ label, value, query, href, icon, color }: Metric) => (
  <Col xs={12} sm={6} xl={3} className="mb-3">
    <Card className="h-100 border-1 mb-0">
      <Card.Body>
        <div className="d-flex align-items-center gap-3">
          <div className="avatar-md rounded flex-centered" style={{ backgroundColor: color }}>
            <IconifyIcon icon={icon} className="fs-24 text-dark" />
          </div>
          <div className="flex-grow-1">
            <div className="text-muted mb-1">{label}</div>
            <h3 className="mb-0">
              {query.isLoading ? <Spinner animation="border" size="sm" /> : query.isError || value === undefined ? '—' : value.toLocaleString()}
            </h3>
            {query.isError && <small className="text-danger">Unable to load</small>}
          </div>
        </div>
        <Link href={href} className="d-inline-block mt-3 small">
          Manage <span aria-hidden>→</span>
        </Link>
      </Card.Body>
    </Card>
  </Col>
)

const formatDate = (value: string) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-GB')
}

export default function DashboardPage() {
  const enquiries = useGetQuotationEnquiriesQuery({ page: 1, limit: 10 }, options)
  const newEnquiries = useGetQuotationEnquiriesQuery({ page: 1, limit: 1, status: 'new' }, options)
  const inProgress = useGetQuotationEnquiriesQuery({ page: 1, limit: 1, status: 'in-progress' }, options)
  const resolved = useGetQuotationEnquiriesQuery({ page: 1, limit: 1, status: 'resolved' }, options)
  const services = useGetAdminServicesQuery(undefined, options)
  const projects = useGetAdminProjectsQuery(undefined, options)
  const blogs = useGetDynamicInsightsQuery({ page: 1, limit: 1 }, options)
  const published = useGetDynamicInsightsQuery({ page: 1, limit: 1, status: 'published' }, options)
  const faqs = useGetHomeFaqQuery(undefined, options)
  const clients = useGetTrustedClientsQuery(undefined, options)
  const testimonials = useGetAdminTestimonialsContentQuery(undefined, options)
  const careers = useGetAdminCareersContentQuery(undefined, options)
  const applications = useGetCareerApplicationsQuery({ page: 1, limit: 1 }, options)
  const gallery = useGetAdminGalleryItemsContentQuery(undefined, options)
  const queries = [
    enquiries,
    newEnquiries,
    inProgress,
    resolved,
    services,
    projects,
    blogs,
    published,
    faqs,
    clients,
    testimonials,
    careers,
    applications,
    gallery,
  ]
  const fetching = queries.some((q) => q.isFetching)
  const failed = queries.some((q) => q.isError)
  const refresh = () => {
    queries.forEach((q) => {
      void q.refetch()
    })
  }
  const metrics: Metric[] = [
    {
      label: 'Total Enquiries',
      value: enquiries.data?.total,
      query: enquiries,
      href: '/contact',
      icon: 'solar:inbox-bold-duotone',
      color: '#EAF2FF',
    },
    {
      label: 'New Enquiries',
      value: newEnquiries.data?.total,
      query: newEnquiries,
      href: '/contact',
      icon: 'solar:letter-bold-duotone',
      color: '#FFF8E6',
    },
    {
      label: 'In Progress',
      value: inProgress.data?.total,
      query: inProgress,
      href: '/contact',
      icon: 'solar:clock-circle-bold-duotone',
      color: '#EAF2FF',
    },
    {
      label: 'Resolved Enquiries',
      value: resolved.data?.total,
      query: resolved,
      href: '/contact',
      icon: 'solar:check-circle-bold-duotone',
      color: '#ECFDF3',
    },
    { label: 'Services', value: services.data?.length, query: services, href: '/services', icon: 'solar:case-round-bold-duotone', color: '#EAF2FF' },
    {
      label: 'Projects',
      value: projects.data?.length,
      query: projects,
      href: '/projects',
      icon: 'solar:folder-with-files-bold-duotone',
      color: '#ECFDF3',
    },
    { label: 'Blogs & Insights', value: blogs.data?.total, query: blogs, href: '/blogs', icon: 'solar:document-text-bold-duotone', color: '#FFF8E6' },
    {
      label: 'Published Articles',
      value: published.data?.total,
      query: published,
      href: '/blogs',
      icon: 'solar:document-text-bold-duotone',
      color: '#ECFDF3',
    },
    {
      label: 'FAQ Questions',
      value: faqs.data?.categories.reduce((sum, category) => sum + category.questions.length, 0),
      query: faqs,
      href: '/faq',
      icon: 'solar:question-circle-bold-duotone',
      color: '#EAF2FF',
    },
    {
      label: 'Client Logos',
      value: clients.data?.logos.length,
      query: clients,
      href: '/trustedClients',
      icon: 'solar:users-group-rounded-bold-duotone',
      color: '#FFF8E6',
    },
    {
      label: 'Testimonials',
      value: testimonials.data?.length,
      query: testimonials,
      href: '/testimonials',
      icon: 'solar:star-bold-duotone',
      color: '#FFF8E6',
    },
    {
      label: 'Career Listings',
      value: careers.data?.length,
      query: careers,
      href: '/careers',
      icon: 'solar:case-round-bold-duotone',
      color: '#ECFDF3',
    },
    {
      label: 'Career Applications',
      value: applications.data?.pagination.total,
      query: applications,
      href: '/career-applications',
      icon: 'solar:inbox-bold-duotone',
      color: '#EAF2FF',
    },
    { label: 'Gallery Items', value: gallery.data?.length, query: gallery, href: '/gallery', icon: 'solar:gallery-bold-duotone', color: '#ECFDF3' },
  ]
  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <h3 className="mb-1">Dashboard</h3>
          <p className="text-muted mb-0">AZOZ website overview · Refreshes every minute</p>
        </div>
        <Button variant="primary" onClick={refresh} disabled={fetching}>
          {fetching ? 'Refreshing…' : 'Refresh counts'}
        </Button>
      </div>
      {failed && <Alert variant="warning">Some data could not be loaded. Unavailable counts are shown as a dash, not zero. Try refreshing.</Alert>}
      <Row>
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </Row>
      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <Card.Title as="h4" className="mb-0">
            Recent Quotation Enquiries
          </Card.Title>
          <Link href="/contact" className="btn btn-sm btn-primary">
            View All
          </Link>
        </Card.Header>
        <Card.Body>
          {enquiries.isLoading ? (
            <div className="text-center py-4">
              <Spinner animation="border" />
            </div>
          ) : enquiries.isError ? (
            <Alert variant="danger">Unable to load enquiries.</Alert>
          ) : (
            <Table responsive hover bordered className="align-middle mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Company</th>
                  <th>Email</th>
                  <th>Project Type</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {!enquiries.data?.data.length ? (
                  <tr>
                    <td colSpan={6} className="text-center py-4">
                      No enquiries found.
                    </td>
                  </tr>
                ) : (
                  enquiries.data.data.map((item) => (
                    <tr key={item._id}>
                      <td>{item.fullName || '—'}</td>
                      <td>{item.companyName || '—'}</td>
                      <td>{item.email || '—'}</td>
                      <td>{item.projectType || '—'}</td>
                      <td>
                        <Badge bg={item.status === 'resolved' ? 'success' : item.status === 'in-progress' ? 'primary' : 'warning'}>
                          {item.status.replace(/-/g, ' ')}
                        </Badge>
                      </td>
                      <td>{formatDate(item.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </>
  )
}
