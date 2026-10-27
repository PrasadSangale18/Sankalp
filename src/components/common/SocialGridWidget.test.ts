import { describe, it, expect } from 'vitest';
import { SocialGridWidget } from './SocialGridWidget';

describe('SocialGridWidget Component', () => {
  it('is defined and exports a functional React component', () => {
    expect(typeof SocialGridWidget).toBe('function');
  });

  it('renders default social links and attributes correctly', () => {
    const defaultProps = {
      githubUrl: 'https://github.com/PrasadSangale18',
      twitterUrl: 'https://x.com',
      instagramUrl: 'https://instagram.com',
      telegramUrl: 'https://t.me',
    };

    const element = SocialGridWidget(defaultProps) as any;
    expect(element).toBeDefined();
    expect(element.props.className).toContain('uiverse-social-root');
    
    // Check main container
    const mainDiv = element.props.children;
    expect(mainDiv.props.className).toBe('main');

    // Check children (4 cards + text + main_back = 6)
    const children = mainDiv.props.children;
    expect(children.length).toBe(6);

    // Verify card 1: Instagram
    const instagramCard = children[0];
    expect(instagramCard.props.href).toBe('https://instagram.com');
    expect(instagramCard.props.title).toContain('Instagram');

    // Verify card 2: GitHub (PrasadSangale18)
    const githubCard = children[1];
    expect(githubCard.props.href).toBe('https://github.com/PrasadSangale18');
    expect(githubCard.props.title).toContain('GitHub');

    // Verify card 3: Telegram
    const telegramCard = children[2];
    expect(telegramCard.props.href).toBe('https://t.me');
    expect(telegramCard.props.title).toContain('Telegram');

    // Verify card 4: X / Twitter
    const twitterCard = children[3];
    expect(twitterCard.props.href).toBe('https://x.com');
    expect(twitterCard.props.title).toContain('X');

    // Verify text banner
    const textBanner = children[4];
    expect(textBanner.props.className).toBe('text');

    // Verify backdrop
    const backdrop = children[5];
    expect(backdrop.props.className).toBe('main_back');
  });
});
