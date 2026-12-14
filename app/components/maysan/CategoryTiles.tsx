import { memo } from 'react';
import { blockLinkUrl } from '../../lib/blockLink';
import { text } from '../../lib/maysan';
import { BlockImage, MaybeLink, SectionHead } from './shared';

export interface CategoryTile {
  image?: string;
  title?: string;
  url?: string;
  url__type?: string;
}

export interface CategoryTilesData {
  eyebrow?: string;
  title?: string;
  tiles?: CategoryTile[];
  [key: string]: unknown;
}

/** `home.maysan-category-tiles`: arched photo tiles that lead to the store's categories. */
export const CategoryTiles = memo(function CategoryTiles({ data }: { data: CategoryTilesData }) {
  const tiles = (data.tiles ?? []).filter((tile) => text(tile.image) && text(tile.title));
  if (!tiles.length) return null;
  return (
    <div className="container">
      <SectionHead eyebrow={data.eyebrow} title={data.title} />
      <ul className="maysan-tiles" role="list">
        {tiles.map((tile, index) => (
          <li key={index} className="maysan-tiles__item">
            <MaybeLink to={blockLinkUrl(tile)} className="maysan-tiles__link">
              <span className="maysan-tiles__media">
                <BlockImage src={text(tile.image)} sizes="(min-width: 1024px) 14vw, 30vw" width={360} height={450} />
              </span>
              <span className="maysan-tiles__name">{text(tile.title)}</span>
            </MaybeLink>
          </li>
        ))}
      </ul>
    </div>
  );
});
