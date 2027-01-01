import { Link } from 'react-router-dom'
import { Title } from '../components/Title'

export function NotFound() {
  return (
    <div className="wrap page-head">
      <Title>Page not found</Title>
      <h1>Nothing at this depth</h1>
      <p className="lead">This page does not exist or has moved.</p>
      <Link to="/" className="btn">Go to the home page</Link>
    </div>
  )
}
