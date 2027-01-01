import { Btn } from '../components/Btn'
import { Kinetic } from '../components/Kinetic'
import { Title } from '../components/Title'

export function NotFound() {
  return (
    <div className="wrap hero page lost" data-beat="hole">
      <Title>Page not found</Title>
      <div className="hero-in">
        <Kinetic as="h1">Nothing at this depth</Kinetic>
        <p className="lead">This page does not exist or has moved.</p>
        <Btn to="/">Back to the surface</Btn>
      </div>
    </div>
  )
}
