import React from 'react'

export default function ReviewFilters() {
    return (
        <div className="market-review-filters">
            <select defaultValue="ordenar">
                <option value="ordenar">Ordenar</option>
                <option value="recentes">Mais recentes</option>
                <option value="uteis">Mais uteis</option>
                <option value="melhores">Melhores avaliacoes</option>
            </select>
            <select defaultValue="qualificacao">
                <option value="qualificacao">Qualificacao</option>
                <option value="todas">Todas</option>
                <option value="5">5 estrelas</option>
                <option value="4">4 estrelas</option>
                <option value="3">3 estrelas</option>
            </select>
        </div>
    )
}
