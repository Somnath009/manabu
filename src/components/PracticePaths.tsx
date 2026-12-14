import { Link } from 'react-router-dom'
import { BookOpen, MessagesSquare, Clock } from 'lucide-react'
export function PracticePaths() {
  return (
    <nav className="practice-paths" aria-label="Applied Japanese">
      <Link to="/read">
        <BookOpen />
        Short stories
      </Link>
      <Link to="/talk">
        <MessagesSquare />
        Conversations
      </Link>
      <Link to="/exam">
        <Clock />
        N5 papers
      </Link>
    </nav>
  )
}
