import {
  isGibberishToken,
  looksLikeSpam,
  normalizeEmail,
} from '../spam';

describe('spam', () => {
  describe('normalizeEmail()', () => {
    it('collapses gmail dots and plus-tags to one canonical inbox', () => {
      expect(normalizeEmail('m.e.y.er.cry.st.al.09@gmail.com')).toBe(
        'meyercrystal09@gmail.com',
      );
      expect(normalizeEmail('MeyerCrystal09+promo@googlemail.com')).toBe(
        'meyercrystal09@gmail.com',
      );
    });

    it('keeps dots for non-gmail providers but still strips plus-tags', () => {
      expect(normalizeEmail('first.last+news@outlook.com')).toBe(
        'first.last@outlook.com',
      );
    });
  });

  describe('isGibberishToken()', () => {
    it('flags random bot tokens', () => {
      expect(isGibberishToken('nJeanGOUsnxLMENM')).toBe(true);
      expect(isGibberishToken('GDLoFevnjfmOccJxtPOU')).toBe(true);
      expect(isGibberishToken('bUPREwqJqXycUrLZAfwJK')).toBe(true);
      expect(isGibberishToken('adUgtnzGtluxxDrgjbvCsEIZ')).toBe(true);
    });

    it('does not flag ordinary names/words', () => {
      expect(isGibberishToken('Marc')).toBe(false);
      expect(isGibberishToken('Christopher')).toBe(false);
      expect(isGibberishToken('Washington')).toBe(false);
    });
  });

  describe('looksLikeSpam()', () => {
    it('flags the real bot submissions seen in the wild', () => {
      expect(
        looksLikeSpam({
          name: 'nJeanGOUsnxLMENM',
          email: 'm.e.y.er.cry.st.al.09@gmail.com',
          message: 'GDLoFevnjfmOccJxtPOU',
        }).isSpam,
      ).toBe(true);
    });

    it('passes genuine inquiries', () => {
      expect(
        looksLikeSpam({
          name: 'Marc',
          email: 'marc.daurizio@gmail.com',
          message:
            'I was looking through the paddles in your app and was curious where you get the spec data. Thanks!',
        }).isSpam,
      ).toBe(false);
      expect(
        looksLikeSpam({ name: 'Traci', message: 'Just want to say hi!' }).isSpam,
      ).toBe(false);
    });

    it('flags a links-only message', () => {
      expect(
        looksLikeSpam({ name: 'Bob', message: 'https://buy-now.example' })
          .isSpam,
      ).toBe(true);
    });
  });
});
