import { copyFile, mkdir, stat, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import sharp from 'sharp'

export const photoExtension = /\.(jpe?g|png|webp|avif)$/i
const limit = 200_000

export async function publishPhoto(source, destination) {
  const original = basename(source)
  await mkdir(destination, { recursive: true })

  if ((await stat(source)).size < limit) {
    await copyFile(source, join(destination, original))
    return original
  }

  const output = 'optimized/' + original + '.webp'
  for (const width of [1600, 1200, 900, 640, 480, 320]) {
    for (const quality of [82, 74, 66]) {
      const image = await sharp(source).autoOrient()
        .resize({ width, height: width, fit: 'inside', withoutEnlargement: true })
        .webp({ quality, effort: 5 }).toBuffer()
      if (image.length < limit) {
        await mkdir(join(destination, 'optimized'), { recursive: true })
        await writeFile(join(destination, output), image)
        return output
      }
    }
  }

  throw new Error(`Could not make ${original} smaller than 200 KB`)
}
