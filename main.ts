//% color=#ff8800 icon="\uf205" block="8x16Matrix"
namespace matrix8x16 {

    const I2C_ADDR = 112
    const WIDTH = 16
    const HEIGHT = 8

    let buffer: number[][] = []

    // -----------------------------
    // Initialisierung
    // -----------------------------
    //% block="Matrix starten"
    export function init(): void {
        buffer = []
        for (let y = 0; y < HEIGHT; y++) {
            buffer.push([])
            for (let x = 0; x < WIDTH; x++) buffer[y].push(0)
        }

        pins.i2cWriteNumber(I2C_ADDR, 0x21, NumberFormat.UInt8BE)
        pins.i2cWriteNumber(I2C_ADDR, 0x81, NumberFormat.UInt8BE)
        pins.i2cWriteNumber(I2C_ADDR, 0xEF, NumberFormat.UInt8BE)

        show()
    }

    // -----------------------------
    // Pixel-Funktionen (Deutsch)
    // -----------------------------
    //% block="LED an x %x y %y"
    export function plot(x: number, y: number): void {
        if (inBounds(x, y)) {
            buffer[y][x] = 1
            show()
        }
    }

    //% block="LED aus x %x y %y"
    export function unplot(x: number, y: number): void {
        if (inBounds(x, y)) {
            buffer[y][x] = 0
            show()
        }
    }

    //% block="LED umschalten x %x y %y"
    export function toggle(x: number, y: number): void {
        if (inBounds(x, y)) {
            buffer[y][x] = buffer[y][x] ? 0 : 1
            show()
        }
    }

    //% block="LED an? x %x y %y"
    export function point(x: number, y: number): boolean {
        return inBounds(x, y) && buffer[y][x] == 1
    }

    //% block="Bild löschen"
    export function clear(): void {
        for (let y = 0; y < HEIGHT; y++)
            for (let x = 0; x < WIDTH; x++)
                buffer[y][x] = 0
        show()
    }

    function inBounds(x: number, y: number): boolean {
        return x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT
    }

    // -----------------------------
    // Anzeige aktualisieren
    // -----------------------------
    function show(): void {
        let data: number[] = []
        data.push(0x00)

        for (let row = 0; row < HEIGHT; row++) {
            let low = 0
            let high = 0

            for (let col = 0; col < 8; col++)
                if (buffer[row][col]) low |= (1 << col)

            for (let col = 8; col < 16; col++)
                if (buffer[row][col]) high |= (1 << (col - 8))

            data.push(low)
            data.push(high)
        }

        pins.i2cWriteBuffer(I2C_ADDR, pins.createBufferFromArray(data))
    }

    // -----------------------------
    // Text scrollen (Deutsch)
    // -----------------------------
    //% block="Text anzeigen %text"
    export function scrollString(text: string): void {
        for (let char of text) {
            scrollChar(char)
        }
    }

    function scrollChar(c: string) {
        for (let shift = 0; shift < WIDTH; shift++) {
            clear()
            plot(shift, 3)
            basic.pause(80)
        }
    }

    // -----------------------------
    // Sprite-System (Deutsch)
    // -----------------------------
    export class Sprite {
        x: number
        y: number
        dir: number
        visible: boolean

        constructor(x: number, y: number) {
            this.x = x
            this.y = y
            this.dir = 0
            this.visible = true
            this.draw()
        }

        draw() {
            if (this.visible) plot(this.x, this.y)
        }

        clear() {
            unplot(this.x, this.y)
        }

        //% block="Sprite %this bewegen um %steps"
        move(steps: number) {
            this.clear()
            if (this.dir == 0) this.x += steps
            if (this.dir == 90) this.y += steps
            if (this.dir == 180) this.x -= steps
            if (this.dir == 270) this.y -= steps
            this.draw()
        }

        //% block="Sprite %this drehen um %degrees °"
        turn(degrees: number) {
            this.dir = (this.dir + degrees + 360) % 360
        }

        //% block="Wenn Sprite %this den Rand berührt, prallt er ab"
        ifOnEdgeBounce() {
            if (this.x < 0) { this.x = 0; this.dir = 0 }
            if (this.x > WIDTH - 1) { this.x = WIDTH - 1; this.dir = 180 }
            if (this.y < 0) { this.y = 0; this.dir = 90 }
            if (this.y > HEIGHT - 1) { this.y = HEIGHT - 1; this.dir = 270 }
        }

        //% block="Berührt Sprite %this Sprite %other?"
        isTouching(other: Sprite): boolean {
            return this.x == other.x && this.y == other.y
        }

        //% block="Sprite %this löschen"
        delete() {
            this.clear()
            this.visible = false
        }
    }

    //% block="Sprite erstellen bei x %x y %y"
    export function createSprite(x: number, y: number): Sprite {
        return new Sprite(x, y)
    }
}