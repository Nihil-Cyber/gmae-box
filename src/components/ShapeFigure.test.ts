import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { ShapeFigure } from './ShapeFigure'

it('draws the ring as one path, so evenodd really cuts the hole', () => {
  const html = renderToStaticMarkup(
    createElement(ShapeFigure, { figure: { kind: 'ring', color: '#000', rotation: 0 } }),
  )
  expect(html).not.toContain('<circle')
  expect(html).toMatch(/<path[^>]*fill-rule="evenodd"[^>]*d="M[^"]*Z M[^"]*Z"/)
})
