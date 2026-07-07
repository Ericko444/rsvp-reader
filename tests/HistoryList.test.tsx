import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HistoryList, type HistoryItemView } from '../src/components/HistoryList';

const entries: HistoryItemView[] = [
  {
    url: 'https://example.com/a',
    title: 'Article A',
    wordCount: 200,
    updatedAt: 2,
    progress: 0.43,
  },
  {
    url: 'https://example.com/b',
    title: 'Article B',
    wordCount: 100,
    updatedAt: 1,
    progress: 1,
  },
];

describe('HistoryList', () => {
  it('renders each entry with its title and progress', () => {
    render(<HistoryList entries={entries} onSelect={() => {}} />);

    expect(screen.getByText('Article A')).toBeInTheDocument();
    expect(screen.getByText('43% read')).toBeInTheDocument();
    expect(screen.getByText('Article B')).toBeInTheDocument();
    expect(screen.getByText('Finished')).toBeInTheDocument();
  });

  it('calls onSelect with the entry url when clicked', () => {
    const onSelect = vi.fn();
    render(<HistoryList entries={entries} onSelect={onSelect} />);

    fireEvent.click(screen.getByText('Article A'));

    expect(onSelect).toHaveBeenCalledWith('https://example.com/a');
  });

  it('renders nothing when there are no entries', () => {
    const { container } = render(<HistoryList entries={[]} onSelect={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });
});
