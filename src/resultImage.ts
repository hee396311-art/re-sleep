import { perspectiveLabels, perspectives, questions, quizTypes, type QuizResult } from './quiz-data'

const fontFamily = '"Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif'

function wrapText(
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  width: number,
  lineHeight: number,
) {
  let line = ''
  for (const word of value.split(' ')) {
    const nextLine = line ? `${line} ${word}` : word
    if (line && ctx.measureText(nextLine).width > width) {
      ctx.fillText(line, x, y)
      line = word
      y += lineHeight
    } else {
      line = nextLine
    }
  }
  ctx.fillText(line, x, y)
}

function roundedFill(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
  ctx.fill()
}

function drawEmblem(ctx: CanvasRenderingContext2D, result: QuizResult) {
  const profile = quizTypes[result.type]
  const glow = ctx.createRadialGradient(600, 332, 24, 600, 332, 246)
  glow.addColorStop(0, `${profile.color}28`)
  glow.addColorStop(1, `${profile.color}00`)
  ctx.fillStyle = glow
  ctx.fillRect(342, 74, 516, 516)

  ctx.lineWidth = 2
  for (const radius of [97, 127, 155]) {
    ctx.strokeStyle = `${profile.color}${radius === 97 ? '73' : '32'}`
    ctx.beginPath()
    ctx.arc(600, 332, radius, 0, 2 * Math.PI)
    ctx.stroke()
  }

  ctx.save()
  ctx.translate(536, 268)
  ctx.scale(2, 2)
  ctx.strokeStyle = profile.color
  ctx.lineWidth = 1.65
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const path of profile.paths) ctx.stroke(new Path2D(path))
  ctx.restore()

  const stars = [[487, 275, 5], [746, 282, 4], [649, 450, 6], [555, 184, 4], [451, 373, 3]] as const
  for (const [x, y, radius] of stars) {
    ctx.fillStyle = profile.color
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, 2 * Math.PI)
    ctx.fill()
  }
}

export async function downloadResultImage(result: QuizResult) {
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 1500
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is unavailable')

  const profile = quizTypes[result.type]
  const background = ctx.createLinearGradient(0, 0, 1200, 1500)
  background.addColorStop(0, '#0b1020')
  background.addColorStop(1, '#211e38')
  ctx.fillStyle = background
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = '#ffffff24'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(44, 44, 1112, 1412, 38)
  ctx.stroke()

  ctx.fillStyle = '#f8fafc'
  ctx.font = '700 32px sans-serif'
  ctx.fillText('RE:SLEEP', 88, 120)
  ctx.textAlign = 'right'
  ctx.fillStyle = '#bcb8d1'
  ctx.font = `400 25px ${fontFamily}`
  ctx.fillText('나의 생활 가치관', 1112, 120)

  drawEmblem(ctx, result)

  ctx.textAlign = 'center'
  ctx.fillStyle = profile.color
  ctx.font = `700 80px ${fontFamily}`
  ctx.fillText(profile.name, 600, 606)
  ctx.fillStyle = '#d8d7e5'
  ctx.font = `400 31px ${fontFamily}`
  wrapText(ctx, profile.description, 600, 679, 875, 48)

  ctx.textAlign = 'left'
  for (const [index, perspective] of perspectives.entries()) {
    const y = 830 + index * 102
    const score = result.scores[perspective]
    const { name, color } = perspectiveLabels[perspective]
    ctx.fillStyle = '#f8fafc'
    ctx.font = `700 30px ${fontFamily}`
    ctx.fillText(name, 120, y)
    ctx.fillStyle = '#ffffff22'
    roundedFill(ctx, 247, y - 22, 687, 24, 12)
    if (score > 0) {
      ctx.fillStyle = color
      roundedFill(ctx, 247, y - 22, 687 * score / questions.length, 24, 12)
    }
    ctx.textAlign = 'right'
    ctx.fillStyle = color
    ctx.fillText(`${score} / ${questions.length}`, 1080, y)
    ctx.textAlign = 'left'
  }

  ctx.fillStyle = '#ffffff0d'
  roundedFill(ctx, 89, 1105, 1022, 195, 22)
  ctx.fillStyle = profile.color
  ctx.font = `700 25px ${fontFamily}`
  ctx.fillText('하루를 돌아보는 질문', 120, 1162)
  ctx.fillStyle = '#f8fafc'
  ctx.font = `400 30px ${fontFamily}`
  wrapText(ctx, profile.reflection, 120, 1212, 930, 44)

  ctx.textAlign = 'center'
  ctx.fillStyle = '#c6c5d8'
  ctx.font = `400 22px ${fontFamily}`
  ctx.fillText('생활 가치관을 탐색하는 체험형 콘텐츠 · 의학적 또는 심리학적 진단에 해당하지 않습니다.', 600, 1388)

  const image = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('PNG export failed')), 'image/png')
  })
  const url = URL.createObjectURL(image)
  const link = document.createElement('a')
  link.href = url
  link.download = `RE-SLEEP-${result.type}.png`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
