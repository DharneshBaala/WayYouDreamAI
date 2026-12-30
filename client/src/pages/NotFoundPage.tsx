import { Link } from 'react-router-dom';
import { Button, Container, EmptyState } from '@/components/common';

export function NotFoundPage() {
  return (
    <Container className="py-20">
      <EmptyState
        title="Page not found"
        description="The page you are looking for has not been built yet or does not exist."
        action={
          <Link to="/">
            <Button variant="primary">Back to home</Button>
          </Link>
        }
      />
    </Container>
  );
}
