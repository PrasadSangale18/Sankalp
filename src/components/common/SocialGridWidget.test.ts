import { describe, it, expect } from 'vitest';
import { SocialGridWidget } from './SocialGridWidget';

describe('SocialGridWidget Component', () => {
  it('is defined and exports a functional React component', () => {
    expect(typeof SocialGridWidget).toBe('function');
  });

  it('renders 2x2 social matrix with only Instagram, X, GitHub, and Telegram', () => {
    const defaultProps = {
      instagramUrl: 'https://www.instagram.com/prasadofc',
      twitterUrl: 'https://x.com/prasadofc',
      githubUrl: 'https://github.com/PrasadSangale18',
      telegramUrl: 'https://t.me/prasadofc',
    };

    const element = SocialGridWidget(defaultProps) as any;
    expect(element).toBeDefined();
    expect(element.props.className).toContain('uiverse-social-root');
    
    // Check main container
    const mainDiv = element.props.children;
    expect(mainDiv.props.className).toBe('main');

    // Check children (4 cards + text + main_back = 6 items)
    const children = mainDiv.props.children;
    expect(children.length).toBe(6);

    // Verify card 1: Instagram
    const instagramCard = children[0];
    expect(instagramCard.props.href).toBe('https://www.instagram.com/prasadofc');
    expect(instagramCard.props.title).toContain('Instagram');

    // Verify card 2: Twitter / X
    const twitterCard = children[1];
    expect(twitterCard.props.href).toBe('https://x.com/prasadofc');
    expect(twitterCard.props.title).toContain('Twitter');

    // Verify card 3: GitHub
    const githubCard = children[2];
    expect(githubCard.props.href).toBe('https://github.com/PrasadSangale18');
    expect(githubCard.props.title).toContain('GitHub');

    // Verify card 4: Telegram
    const telegramCard = children[3];
    expect(telegramCard.props.href).toBe('https://t.me/prasadofc');
    expect(telegramCard.props.title).toContain('Telegram');

    // Verify text banner
    const textBanner = children[4];
    expect(textBanner.props.className).toBe('text');

    // Verify backdrop
    const backdrop = children[5];
    expect(backdrop.props.className).toBe('main_back');
  });
});
