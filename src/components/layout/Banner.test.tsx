import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Banner } from './Banner';

const small = { src: '/media/banner-small.webp', width: 720, height: 310 };
const large = { src: '/media/banner.webp', width: 1200, height: 516 };

describe('Banner', () => {
  it('offers the small file to phones and the full-size one to everything else', () => {
    render(<Banner small={small} large={large} />);

    const image = screen.getByRole('img', { name: 'Rick and Morty artwork' });
    expect(image).toHaveAttribute(
      'srcset',
      '/media/banner-small.webp 720w, /media/banner.webp 1200w',
    );
    // Without `srcset` support the full-size file is still what loads.
    expect(image).toHaveAttribute('src', '/media/banner.webp');
  });

  it('reserves the space of the full-size file and is fetched first', () => {
    render(<Banner small={small} large={large} />);

    const image = screen.getByRole('img', { name: 'Rick and Morty artwork' });
    expect(image).toHaveAttribute('width', '1200');
    expect(image).toHaveAttribute('height', '516');
    expect(image).toHaveAttribute('fetchpriority', 'high');
    // It is the largest contentful paint: it must be neither lazy nor faded in.
    expect(image).not.toHaveAttribute('loading', 'lazy');
  });
});
