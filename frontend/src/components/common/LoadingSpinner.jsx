const SIZE_CLASSES = {
  sm: 'h-4 w-4 border-2',
  md: 'h-8 w-8 border-2',
  lg: 'h-12 w-12 border-4',
};

/**
 * LoadingSpinner — centered animated spinner.
 * Props:
 *   size: 'sm' | 'md' | 'lg' (default: 'md')
 *   fullScreen: boolean — if true, takes up full viewport height
 */
export default function LoadingSpinner({ size = 'md', fullScreen = false }) {
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES.md;

  const spinner = (
    <div
      className={`${sizeClass} rounded-full border-blue-600 border-t-transparent animate-spin`}
    />
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        {spinner}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-8">
      {spinner}
    </div>
  );
}
