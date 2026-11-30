import { cn } from '../utils';

describe('utils', () => {
  describe('cn (className utility)', () => {
    it('merges class names correctly', () => {
      expect(cn('text-red-500', 'bg-blue-500')).toBe('text-red-500 bg-blue-500');
    });

    it('handles conditional classes', () => {
      expect(cn('base', true && 'included', false && 'excluded')).toBe('base included');
    });

    it('handles undefined and null values', () => {
      expect(cn('base', undefined, null, 'valid')).toBe('base valid');
    });

    it('handles Tailwind merge conflicts', () => {
      const result = cn('p-4', 'p-6');
      expect(result).toBe('p-6');
    });

    it('returns empty string for no arguments', () => {
      expect(cn()).toBe('');
    });
  });
});
