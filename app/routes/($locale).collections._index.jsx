import {useLoaderData} from 'react-router';
import {MomentCard, MomentGrid} from '~/components/MomentCard';
import {isMoment} from '~/lib/moments';
import {PageTitle} from '~/components/PageTitle';

/**
 * @type {Route.MetaFunction}
 */
export const meta = () => {
  return [{title: 'Moments | Oddly Specific'}];
};

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader({context}) {
  const {collections} = await context.storefront.query(MOMENTS_PAGE_QUERY);

  // Alla kollektioner utom "Home page" och "oddest-of-the-odd" är moments
  return {moments: collections.nodes.filter(isMoment)};
}

export default function Moments() {
  /** @type {LoaderReturnData} */
  const {moments} = useLoaderData();

  return (
    <div className="catalog">
      <PageTitle subtitle="for when “vanilla” just won’t cut it">
        Moments
      </PageTitle>
      {moments.length ? (
        <MomentGrid>
          {moments.map((moment, index) => (
            <MomentCard
              key={moment.id}
              title={moment.title}
              to={`/collections/${moment.handle}`}
              index={index}
            />
          ))}
        </MomentGrid>
      ) : (
        <p>No moments yet – check back soon.</p>
      )}
    </div>
  );
}

const MOMENTS_PAGE_QUERY = `#graphql
  fragment MomentsPageCollection on Collection {
    id
    title
    handle
  }
  query MomentsPage($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collections(first: 50, sortKey: TITLE) {
      nodes {
        ...MomentsPageCollection
      }
    }
  }
`;

/** @typedef {import('./+types/collections._index').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
