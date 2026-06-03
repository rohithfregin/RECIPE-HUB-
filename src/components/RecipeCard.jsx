import { Link } from 'react-router-dom';
import { useState } from 'react';

export default function RecipeCard({ recipe }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  return (
    <Link to={`/recipe/${recipe._id}`}
      className="block rounded-2xl overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 group"
      style={{ backgroundColor: '#4A4A4A', border: '1px solid #5e5e5e', boxShadow: '0 4px 15px rgba(0,0,0,0.3)' }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 30px rgba(109,129,156,0.25)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.3)'}>

      {/* Image */}
      <div className="w-full h-52 relative overflow-hidden" style={{ backgroundColor: '#3a3a3a' }}>
        {recipe.mediaType === 'video' && recipe.videoURL ? (
          <div className="w-full h-full flex items-center justify-center relative" style={{ backgroundColor: '#2e2e2e' }}>
            <div className="absolute inset-0 opacity-30" style={{ background: 'linear-gradient(135deg, #4A4A4A, #6D819C)' }}></div>
            <div className="w-16 h-16 rounded-full flex items-center justify-center z-10 shadow-xl"
              style={{ backgroundColor: 'rgba(109,129,156,0.9)' }}>
              <svg className="w-7 h-7 ml-1" style={{ color: '#FFFFE3' }} fill="currentColor" viewBox="0 0 20 20">
                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
              </svg>
            </div>
            <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-xs font-bold"
              style={{ backgroundColor: '#6D819C', color: '#FFFFE3' }}>VIDEO</div>
          </div>
        ) : recipe.mediaURL && !imageError ? (
          <>
            {!imageLoaded && <div className="w-full h-full animate-pulse" style={{ backgroundColor: '#3a3a3a' }}></div>}
            <img src={recipe.mediaURL} alt={recipe.title}
              className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${imageLoaded ? 'opacity-100' : 'opacity-0 absolute'}`}
              onLoad={() => setImageLoaded(true)} onError={() => setImageError(true)} />
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ background: 'linear-gradient(to top, rgba(46,46,46,0.6) 0%, transparent 60%)' }}></div>
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #4A4A4A 0%, #3a3a3a 100%)' }}>
            <svg className="w-10 h-10 mb-2" style={{ color: '#6D819C' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-xs font-medium" style={{ color: '#CBCBCB' }}>{recipe.category || 'Recipe'}</span>
          </div>
        )}

        {/* Category badge on image */}
        {recipe.category && recipe.mediaURL && !imageError && imageLoaded && (
          <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full text-xs font-medium"
            style={{ backgroundColor: 'rgba(46,46,46,0.85)', color: '#CBCBCB', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,227,0.1)' }}>
            {recipe.category}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-bold text-sm mb-2 line-clamp-2 leading-snug transition-colors"
          style={{ color: '#FFFFE3' }}>
          {recipe.title}
        </h3>
        <p className="text-xs mb-3" style={{ color: '#CBCBCB' }}>
          by <span className="font-medium" style={{ color: '#8a9bb5' }}>{recipe.userId?.name || 'Anonymous'}</span>
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {recipe.likes?.length > 0 && (
              <span className="flex items-center gap-1 text-xs" style={{ color: '#8a9bb5' }}>
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                </svg>
                {recipe.likes.length}
              </span>
            )}
            {recipe.comments?.length > 0 && (
              <span className="flex items-center gap-1 text-xs" style={{ color: '#CBCBCB' }}>
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
                </svg>
                {recipe.comments.length}
              </span>
            )}
          </div>
          {!recipe.mediaURL && recipe.category && (
            <span className="text-xs px-2 py-0.5 rounded-full"
              style={{ backgroundColor: 'rgba(109,129,156,0.2)', color: '#8a9bb5', border: '1px solid rgba(109,129,156,0.3)' }}>
              {recipe.category}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
