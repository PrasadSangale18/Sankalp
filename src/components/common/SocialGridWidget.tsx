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
 * 2x2 Interactive 3D Animated Card Matrix by Praashoo7 on Uiverse.io
 * Curated with Prasad Sangale's official channels: Instagram, X, GitHub, and Telegram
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
      {/* From Uiverse.io by Praashoo7 — 2x2 Matrix */}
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
            xmlnsXlink="http://www.w3.org/1999/xlink"
            xmlns="http://www.w3.org/2000/svg"
            className="instagram"
          >
            <g
              style={{ mixBlendMode: 'normal' }}
              stroke="none"
              fillRule="nonzero"
            >
              <g transform="scale(8,8)">
                <path d="M11.46875,5c-3.55078,0 -6.46875,2.91406 -6.46875,6.46875v9.0625c0,3.55078 2.91406,6.46875 6.46875,6.46875h9.0625c3.55078,0 6.46875,-2.91406 6.46875,-6.46875v-9.0625c0,-3.55078 -2.91406,-6.46875 -6.46875,-6.46875zM11.46875,7h9.0625c2.47266,0 4.46875,1.99609 4.46875,4.46875v9.0625c0,2.47266 -1.99609,4.46875 -4.46875,4.46875h-9.0625c-2.47266,0 -4.46875,-1.99609 -4.46875,-4.46875v-9.0625c0,-2.47266 1.99609,-4.46875 4.46875,-4.46875zM21.90625,9.1875c-0.50391,0 -0.90625,0.40234 -0.90625,0.90625c0,0.50391 0.40234,0.90625 0.90625,0.90625c0.50391,0 0.90625,-0.40234 0.90625,-0.90625c0,-0.50391 -0.40234,-0.90625 -0.90625,-0.90625zM16,10c-3.30078,0 -6,2.69922 -6,6c0,3.30078 2.69922,6 6,6c3.30078,0 6,-2.69922 6,-6c0,-3.30078 -2.69922,-6 -6,-6zM16,12c2.22266,0 4,1.77734 4,4c0,2.22266 -1.77734,4 -4,4c-2.22266,0 -4,-1.77734 -4,-4c0,-2.22266 1.77734,-4 4,-4z" />
              </g>
            </g>
          </svg>
        </a>

        {/* 2. Twitter / X (Top-Right) */}
        <a
          href={twitterUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="card"
          title="Twitter / X (@prasadofc)"
          aria-label="Twitter / X Profile"
        >
          <svg
            height="30px"
            width="30px"
            viewBox="0 0 48 48"
            xmlns="http://www.w3.org/2000/svg"
            className="twitter"
          >
            <path d="M42,12.429c-1.323,0.586-2.746,0.977-4.247,1.162c1.526-0.906,2.7-2.351,3.251-4.058c-1.428,0.837-3.01,1.452-4.693,1.776C34.967,9.884,33.05,9,30.926,9c-4.08,0-7.387,3.278-7.387,7.32c0,0.572,0.067,1.129,0.193,1.67c-6.138-0.308-11.582-3.226-15.224-7.654c-0.64,1.082-1,2.349-1,3.686c0,2.541,1.301,4.778,3.285,6.096c-1.211-0.037-2.351-0.374-3.349-0.914c0,0.022,0,0.055,0,0.086c0,3.551,2.547,6.508,5.923,7.181c-0.617,0.169-1.269,0.263-1.941,0.263c-0.477,0-0.942-0.054-1.392-0.135c0.94,2.902,3.667,5.023,6.898,5.086c-2.528,1.96-5.712,3.134-9.174,3.134c-0.598,0-1.183-0.034-1.761-0.104C9.268,36.786,13.152,38,17.321,38c13.585,0,21.017-11.156,21.017-20.834c0-0.317-0.01-0.633-0.025-0.945C39.763,15.197,41.013,13.905,42,12.429" />
          </svg>
        </a>

        {/* 3. GitHub (Bottom-Left) */}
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

        {/* 4. Telegram (Bottom-Right) */}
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

        {/* Hover Text Banner */}
        <p className="text">
          HOVER
          <br />
          <br />
          FOR
          <br />
          <br />
          SOCIAL
        </p>

        {/* Rotating Gradient Backdrop */}
        <div className="main_back" />
      </div>
    </div>
  );
};

export default SocialGridWidget;
