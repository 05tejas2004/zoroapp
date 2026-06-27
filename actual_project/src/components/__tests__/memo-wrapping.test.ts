import { describe, it, expect } from 'vitest';
import Dashboard from '../Dashboard';
import BottomTabBar from '../BottomTabBar';
import Header from '../Header';

const MEMO_TYPE = Symbol.for('react.memo');

describe('R98-E: critical components are React.memo-wrapped', () => {
  it('Dashboard is wrapped in React.memo', () => {
    expect((Dashboard as any).$$typeof).toBe(MEMO_TYPE);
    expect((Dashboard as any).type?.displayName || (Dashboard as any).type?.name).toBe('Dashboard');
  });

  it('BottomTabBar is wrapped in React.memo', () => {
    expect((BottomTabBar as any).$$typeof).toBe(MEMO_TYPE);
    expect((BottomTabBar as any).type?.displayName || (BottomTabBar as any).type?.name).toBe('BottomTabBar');
  });

  it('Header is wrapped in React.memo', () => {
    expect((Header as any).$$typeof).toBe(MEMO_TYPE);
    expect((Header as any).type?.displayName || (Header as any).type?.name).toBe('Header');
  });
});
