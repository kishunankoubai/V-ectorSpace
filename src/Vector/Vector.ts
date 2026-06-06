export class Vector<T> {
    private readonly values: { length: T } & number[];

    constructor(...values: { length: T } & number[]) {
        this.values = values;
    }

    get g$copy() {
        return new Vector(...this.values) as Vector<T>;
    }

    get g$array(): { length: T } & number[] {
        return window.structuredClone(this.values);
    }

    get g$dim(): number {
        return this.values.length;
    }

    get g$size(): number {
        return Math.hypot(...this.values);
    }

    get g$isZero(): boolean {
        return this.values.every((value) => value === 0);
    }

    get g$unit(): Vector<T> | null {
        if (this.g$isZero) return null;
        return this.mul(1 / this.g$size);
    }

    get g$normal2d(): Vector<2> | null {
        if (this.values.length <= 1) return null;
        if (this.g$isZero) return null;
        return new Vector(this.values[1], -this.values[0]);
    }

    get g$angle2d(): number {
        if (this.values.length <= 1) return 0;
        if (this.g$isZero) return 0;
        return Math.atan2(this.values[1], this.values[0]);
    }

    get(index: number): number {
        return this.values[index];
    }

    /**
     * 加法
     */
    add(vec: Vector<T>): Vector<T> {
        const array = vec.g$array;
        return new Vector(...this.values.map((value, i) => value + array[i])) as Vector<T>;
    }

    /**
     * 減法
     */
    sub(vec: Vector<T>): Vector<T> {
        const array = vec.g$array;
        return new Vector(...this.values.map((value, i) => value - array[i])) as Vector<T>;
    }

    /**
     * スカラー倍
     */
    mul(scaler: number): Vector<T> {
        return new Vector(...this.values.map((value) => scaler * value)) as Vector<T>;
    }

    /**
     * サイズ変更
     */
    setSize(size: number): Vector<T> {
        if (this.g$isZero) return new Vector(...this.values.map((_) => 0)) as Vector<T>;
        return this.g$unit!.mul(size);
    }

    /**
     * 内積
     */
    dot(vec: Vector<T>): number {
        const array = vec.g$array;
        return this.values.map((value, i) => value * array[i]).reduce((prev, current) => prev + current);
    }

    /**
     * 回転
     */
    rot2d(radian: number, center: Vector<2> = new Vector(0, 0)): Vector<2> {
        const x = (this.values.length >= 1 ? this.values[0] : 0) - center.get(0);
        const y = (this.values.length >= 2 ? this.values[1] : 0) - center.get(1);
        return new Vector(x * Math.cos(radian) - y * Math.sin(radian) + center.get(0), x * Math.sin(radian) + y * Math.cos(radian) + center.get(1));
    }

    cross2d(vec: Vector<2>): number {
        const x = (this.values.length >= 1 ? this.values[0] : 0) - vec.get(0);
        const y = (this.values.length >= 2 ? this.values[1] : 0) - vec.get(1);
        return this.values[0] * y - this.values[1] * x;
    }

    /**
     * 距離
     */
    distance(vec: Vector<T>): number {
        return this.sub(vec).g$size;
    }
}

type ConcreteNumber<T> = number extends T ? ["引数の個数が不明です"] : T;

export function v<T>(...values: { length: ConcreteNumber<T> } & number[]): Vector<T> {
    return new Vector(...(values as { length: T } & number[])) as Vector<T>;
}
