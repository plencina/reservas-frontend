import { useState, useEffect } from "react"
import { generateDatesMonth } from "../../lib/utils";

interface Days {
    id: string;
    i: number;
    qt: number;
    date: string;
}

export default function SquareGraph({ title, values }: { title: string, values: Record<string, number> }) {
    const [month, setMonth] = useState<Days[] | null>(null)

    useEffect(() => {
        const _month = generateDatesMonth()
        const entries = Object.entries(values)
        for (let [date, quantity] of entries) {
            for (let index in _month) {
                if (_month[index].date === date) {
                    _month[index].qt = quantity
                    break
                }
            }
        }
        setMonth(_month)
    }, [])

    return <div className="card">
        <h3>{title}</h3>
        <div className="square-graph padding-t-1">
            {
                month && month.map(element => <div key={element.id} className="squaregraph flex center">
                    <p className="font-small">{element.i}</p>
                    <p>{element.qt}</p>
                </div>)
            }
        </div>
    </div>
}