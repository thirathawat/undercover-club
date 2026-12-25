import { describe, expect, it } from 'vitest';

import buildRoom from 'testUtils/buildRoom';
import isViewerHost from '.';

describe('isViewerHost()', () => {
  it('should be true for the host', () => {
    expect(isViewerHost(buildRoom({ hostId: 'a' }))).toBe(true);
  });

  it('should be false for a guest', () => {
    expect(isViewerHost(buildRoom({ hostId: 'b' }))).toBe(false);
  });
});
