import Header from './Header'

export default function LoadingSpinner({ fullPage = false, withHeader = false }) {
  if (fullPage) {
    return (
      <div className="loading-screen">
        {withHeader && <Header />}
        <div className="loading-screen-body">
          <div className="spinner" />
        </div>
      </div>
    )
  }

  return <div className="spinner" />
}
