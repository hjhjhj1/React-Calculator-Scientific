import { render, screen } from '@testing-library/react';
import App from './App';

test('renders calculator title', () => {
  render(<App />);
  const titleElement = screen.getByText(/React Calculator/i);
  expect(titleElement).toBeInTheDocument();
});

test('renders number buttons', () => {
  render(<App />);
  expect(screen.getByText('7')).toBeInTheDocument();
  expect(screen.getByText('8')).toBeInTheDocument();
  expect(screen.getByText('9')).toBeInTheDocument();
});

test('renders data analysis button', () => {
  render(<App />);
  expect(screen.getByText(/数据分析/i)).toBeInTheDocument();
});
