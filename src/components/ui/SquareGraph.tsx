import { nanoid } from "nanoid"
import { useState, useEffect } from "react"

interface Days {
    id: string;
    i: number;
    qt: number;
    date: number;
}

export default function SquareGraph() {
    const [month, setMonth] = useState<Days[]>()
    const generateMonth = () => {
        let days = []
        const date = new Date(Date.now())
        const month = date.getMonth()
        date.setDate(1)
        date.setHours(0, 0, 0, 0)
        for (let i = 1; i <= 31; i++) {
            if (date.getMonth() != month) break;
            const object = {
                id: nanoid(),
                i: i,
                qt: 0,
                date: date.getDate()
            }
            days.push(object)
        }
        setMonth(days)
    }

    useEffect(() => {
        generateMonth()
    }, [])

    return <div className="card">
        <h3>Reservas por día del mes</h3>
        <div className="square-graph padding-t-1">
            {
                month && month.map(element => <div key={element.id} className="sqtest flex center">
                    <p>{element.i}</p>
                    <p>{element.qt}</p>
                </div>)
            }
        </div>
    </div>
}