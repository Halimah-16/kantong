// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from './App.jsx';

afterEach(cleanup);

async function openDemo() {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /try the demo/i }));
  await screen.findByRole('heading', { name: /budgets by category/i });
}

describe('App in demo mode', () => {
  it('opens the dashboard with sample data', async () => {
    await openDemo();
    expect(screen.getByRole('heading', { name: /spending over six months/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /savings goals/i })).toBeTruthy();
    expect(screen.getByText('Laptop fund')).toBeTruthy();
    expect(screen.getAllByRole('row').length).toBeGreaterThan(5);
  });

  it('adds an expense and shows it in the table', async () => {
    await openDemo();
    const before = screen.getAllByRole('row').length;
    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '12500' } });
    fireEvent.change(screen.getByLabelText('Note (optional)'), { target: { value: 'Test coffee' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add expense' }));

    expect(await screen.findByText('Expense added.')).toBeTruthy();
    expect(screen.getByText('Test coffee')).toBeTruthy();
    expect(screen.getAllByRole('row').length).toBe(before + 1);
  });

  it('asks for an amount before saving', async () => {
    await openDemo();
    fireEvent.click(screen.getByRole('button', { name: 'Add expense' }));
    expect(await screen.findByText('Enter an amount first.')).toBeTruthy();
  });

  it('returns to the sign-in screen when leaving the demo', async () => {
    await openDemo();
    fireEvent.click(screen.getByRole('button', { name: /exit demo/i }));
    expect(await screen.findByRole('heading', { name: /know where your allowance goes/i })).toBeTruthy();
  });
});
