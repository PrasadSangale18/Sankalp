import React from 'react';
import './SocialGridWidget.css';

export interface SocialGridWidgetProps {
  className?: string;
  instagramUrl?: string;
  githubUrl?: string;
  telegramUrl?: string;
  twitterUrl?: string;
}

/**
 * SocialGridWidget
 * Interactive 2x2 3D animated card matrix for Prasad Sangale
 * Features 4 curated channels: Instagram, GitHub, Telegram, and X
 */
export const SocialGridWidget: React.FC<SocialGridWidgetProps> = ({
  className = '',
  instagramUrl = 'https://www.instagram.com/prasadofc',
  githubUrl = 'https://github.com/PrasadSangale18',
  telegramUrl = 'https://t.me/prasadofc',
  twitterUrl = 'https://x.com/prasadofc',
}) => {
  return (
    <div className={`uiverse-social-root ${className}`}>
      <div className="main">
        {/* 1. Instagram (Top-Left) */}
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="card"
          title="Instagram (@prasadofc)"
          aria-label="Instagram Profile"
        >
          <svg
            fillRule="nonzero"
            height="30px"
            width="30px"
            viewBox="0 0 256 256"
            xmlns="http://www.w3.org/2000/svg"
            className="instagram"
          >
            <g style={{ mixBlendMode: 'normal' }} stroke="none" fillRule="nonzero">
              <g transform="scale(8,8)">
                <path d="M11.46875,5c-3.55078,0 -6.46875,2.91406 -6.46875,6.46875v9.0625c0,3.55078 2.91406,6.46875 6.46875,6.46875h9.0625c3.55078,0 6.46875,-2.91406 6.46875,-6.46875v-9.0625c0,-3.55078 -2.91406,-6.46875 -6.46875,-6.46875zM11.46875,7h9.0625c2.47266,0 4.46875,1.99609 4.46875,4.46875v9.0625c0,2.47266 -1.99609,4.46875 -4.46875,4.46875h-9.0625c-2.47266,0 -4.46875,-1.99609 -4.46875,-4.46875v-9.0625c0,-2.47266 1.99609,-4.46875 4.46875,-4.46875zM21.90625,9.1875c-0.50391,0 -0.90625,0.40234 -0.90625,0.90625c0,0.50391 0.40234,0.90625 0.90625,0.90625c0.50391,0 0.90625,-0.40234 0.90625,-0.90625c0,-0.50391 -0.40234,-0.90625 -0.90625,-0.90625zM16,10c-3.30078,0 -6,2.69922 -6,6c0,3.30078 2.69922,6 6,6c3.30078,0 6,-2.69922 6,-6c0,-3.30078 -2.69922,-6 -6,-6zM16,12c2.22266,0 4,1.77734 4,4c0,2.22266 -1.77734,4 -4,4c-2.22266,0 -4,-1.77734 -4,-4c0,-2.22266 1.77734,-4 4,-4z" />
              </g>
            </g>
          </svg>
        </a>

        {/* 2. GitHub (Top-Right) */}
        <a
          href={githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="card"
          title="GitHub (@PrasadSangale18)"
          aria-label="GitHub Profile"
        >
          <svg
            height="30px"
            width="30px"
            viewBox="0 0 30 30"
            xmlns="http://www.w3.org/2000/svg"
            className="github"
          >
            <path d="M15,3C8.373,3,3,8.373,3,15c0,5.623,3.872,10.328,9.092,11.63C12.036,26.468,12,26.28,12,26.047v-2.051 c-0.487,0-1.303,0-1.508,0c-0.821,0-1.551-0.353-1.905-1.009c-0.393-0.729-0.461-1.844-1.435-2.526 c-0.289-0.227-0.069-0.486,0.264-0.451c0.615,0.174,1.125,0.596,1.605,1.222c0.478,0.627,0.703,0.769,1.596,0.769 c0.433,0,1.081-0.025,1.691-0.121c0.328-0.833,0.895-1.6,1.588-1.962c-3.996-0.411-5.903-2.399-5.903-5.098 c0-1.162,0.495-2.286,1.336-3.233C9.053,10.647,8.706,8.73,9.435,8c1.798,0,2.885,1.166,3.146,1.481C13.477,9.174,14.461,9,15.495,9 c1.036,0,2.024,0.174,2.922,0.483C18.675,9.17,19.763,8,21.565,8c0.732,0.731,0.381,2.656,0.102,3.594 c0.836,0.945,1.328,2.066,1.328,3.226c0,2.697-1.904,4.684-5.894,5.097C18.199,20.49,19,22.1,19,23.313v2.734 c0,0.104-0.023,0.179-0.035,0.268C23.641,24.676,27,20.236,27,15C27,8.373,21.627,3,15,3z" />
          </svg>
        </a>

        {/* 3. Telegram (Bottom-Left) */}
        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="card"
          title="Telegram (@prasadofc)"
          aria-label="Telegram Channel"
        >
          <svg
            height="30px"
            width="30px"
            viewBox="0 0 48 48"
            xmlns="http://www.w3.org/2000/svg"
            className="telegram"
          >
            <path d="M24 4A20 20 0 1 0 24 44A20 20 0 1 0 24 4Z" />
            <path
              d="M33.95,15l-3.746,19.126c0,0-0.161,0.874-1.245,0.874c-0.576,0-0.873-0.274-0.873-0.274l-8.114-6.733 l-3.97-2.001l-5.095-1.355c0,0-0.907-0.262-0.907-1.012c0-0.625,0.933-0.923,0.933-0.923l21.316-8.468 c-0.001-0.001,0.651-0.235,1.126-0.234C33.667,14,34,14.125,34,14.5C34,14.75,33.95,15,33.95,15z"
              fill="#fff"
            />
            <path
              d="M23,30.505l-3.426,3.374c0,0-0.149,0.115-0.348,0.12c-0.069,0.002-0.143-0.009-0.219-0.043 l0.964-5.965L23,30.505z"
              fill="#b0bec5"
            />
            <path
              d="M29.897,18.196c-0.169-0.22-0.481-0.26-0.701-0.093L16,26c0,0,2.106,5.892,2.427,6.912 c0.322,1.021,0.58,1.045,0.58,1.045l0.964-5.965l9.832-9.096C30.023,18.729,30.064,18.416,29.897,18.196z"
              fill="#cfd8dc"
            />
          </svg>
        </a>

        {/* 4. X / Twitter (Bottom-Right) */}
        <a
          href={twitterUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="card"
          title="X (@prasadofc)"
          aria-label="X Profile"
        >
          <svg
            height="26px"
            width="26px"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            className="twitter"
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </a>

        {/* Hover Text Banner */}
        <p className="text">
          HOVER
          <br />
          FOR
          <br />
          LINKS
        </p>

        {/* Rotating Gradient Backdrop */}
        <div className="main_back" />
      </div>
    </div>
  );
};

export default SocialGridWidget;
