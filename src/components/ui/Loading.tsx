export default function Loading() {
    return <div className="flex wrap gap-05">
        {
            Array.from({ length: 4 }).map((_, index) => <div key={index + 33} className="card loading">
                <div className="loading-top"></div>
                <div className="loading-bottom"></div>
            </div>)
        }
    </div>
}   