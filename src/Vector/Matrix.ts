import { getMaxElements } from "../Utilities/Common";
import { Vector } from "./Vector";

class Matrix<T, U> {
    private readonly vectors: { length: T } & Vector<U>[];
    constructor(...vectors: { length: T } & Vector<U>[]) {
        if (getMaxElements(vectors, (vector) => vector.g$dim).length === vectors.length) throw Error("長方形になっていません");
        this.vectors = vectors;
    }

    get g$hVectors(): { length: T } & Vector<U>[] {
        return this.vectors;
    }

    get g$vVectors(): { length: U } & Vector<T>[] {
        return this.vectors[0].g$array.map((_, i) => new Vector(...this.vectors.map((vector) => vector.get(i))) as Vector<T>) as { length: U } & Vector<T>[];
    }

    get g$array(): number[][] {
        return this.vectors.map((vector) => vector.g$array);
    }

    static fromArray(array: number[][]) {
        return new Matrix(...array.map((a) => new Vector(...a)));
    }

    /**
     * 加法
     */
    add(matrix: Matrix<T, U>): Matrix<T, U> {
        const array = matrix.g$hVectors;
        return new Matrix(...this.vectors.map((vector, i) => vector.add(array[i]))) as Matrix<T, U>;
    }

    /**
     * 減法
     */
    sub(matrix: Matrix<T, U>): Matrix<T, U> {
        const array = matrix.g$hVectors;
        return new Matrix(...this.vectors.map((vector, i) => vector.sub(array[i]))) as Matrix<T, U>;
    }

    /**
     * スカラー倍
     */
    mul(scaler: number): Matrix<T, U> {
        return new Matrix(...this.vectors.map((vector) => vector.mul(scaler))) as Matrix<T, U>;
    }

    /**
     * 行列積
     */
    prod<V>(matrix: Matrix<U, V>) {
        const vVectors = matrix.g$vVectors;
        const array = Array.from({ length: this.vectors.length }, () => Array.from({ length: matrix.g$hVectors[0].g$dim }, () => undefined));
        const resultArray = array.map((a, i) => a.map((_, j) => this.vectors[i].dot(vVectors[j])));
        return Matrix.fromArray(resultArray) as Matrix<T, V>;
    }
}
