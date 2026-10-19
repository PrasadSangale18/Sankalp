import { describe, it, expect } from 'vitest';
import { SocialGridWidget } from './SocialGridWidget';

describe('SocialGridWidget Component', () => {
  it('is defined and exports a functional React component', () => {
    expect(typeof SocialGridWidget).toBe('function');
  });

  it('renders default social links and attributes correctly', () => {
    const defaultProps = {
      githubUrl: 'https://github.com/PrasadSangale18',
      uiverseUrl: 'https://uiverse.io/profile/Praashoo7',
      twitterUrl: 'https://x.com',
      discordUrl: 'https://discord.com',
      instagramUrl: 'https://instagram.com',
      redditUrl: 'https://reddit.com',
      telegramUrl: 'https://t.me',
      codepenUrl: 'https://codepen.io',
      dribbbleUrl: 'https://dribbble.com',
    };

    const element = SocialGridWidget(defaultProps) as any;
    expect(element).toBeDefined();
    expect(element.props.className).toContain('uiverse-social-root');
    
    // Check main container
    const mainDiv = element.props.children;
    expect(mainDiv.props.className).toBe('main');

    // Check children (9 cards + text + main_back)
    const children = mainDiv.props.children;
    expect(children.length).toBe(11);

    // Verify card 1: Instagram
    const instagramCard = children[0];
    expect(instagramCard.props.href).toBe('https://instagram.com');
    expect(instagramCard.props.title).toBe('Instagram');

    // Verify card 5: Uiverse (Praashoo7)
    const uiverseCard = children[4];
    expect(uiverseCard.props.href).toBe('https://uiverse.io/profile/Praashoo7');
    expect(uiverseCard.props.title).toContain('Praashoo7');

    // Verify card 7: GitHub (PrasadSangale18)
    const githubCard = children[6];
    expect(githubCard.props.href).toBe('https://github.com/PrasadSangale18');
    expect(githubCard.props.title).toContain('PrasadSangale18');

    // Verify text banner
    const textBanner = children[9];
    expect(textBanner.props.className).toBe('text');

    // Verify backdrop
    const backdrop = children[10];
    expect(backdrop.props.className).toBe('main_back');
  });
});
