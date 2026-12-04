#![deny(unsafe_code)]

// The fixed scalar ABI keeps JavaScript out of the module's linear memory.
#[allow(unsafe_code)]
#[no_mangle]
pub extern "C" fn determinant(
    size: usize,
    m00: f64, m01: f64, m02: f64, m03: f64, m04: f64, m05: f64,
    m10: f64, m11: f64, m12: f64, m13: f64, m14: f64, m15: f64,
    m20: f64, m21: f64, m22: f64, m23: f64, m24: f64, m25: f64,
    m30: f64, m31: f64, m32: f64, m33: f64, m34: f64, m35: f64,
    m40: f64, m41: f64, m42: f64, m43: f64, m44: f64, m45: f64,
    m50: f64, m51: f64, m52: f64, m53: f64, m54: f64, m55: f64,
) -> f64 {
    let mut matrix = [
        [m00, m01, m02, m03, m04, m05],
        [m10, m11, m12, m13, m14, m15],
        [m20, m21, m22, m23, m24, m25],
        [m30, m31, m32, m33, m34, m35],
        [m40, m41, m42, m43, m44, m45],
        [m50, m51, m52, m53, m54, m55],
    ];
    if !(2..=matrix.len()).contains(&size) {
        return f64::NAN;
    }
    let matrix = &mut matrix[..size];
    let mut determinant = 1.0;
    for column in 0..size {
        let mut pivot = column;
        for row in column + 1..size {
            if matrix[row][column].abs() > matrix[pivot][column].abs() {
                pivot = row;
            }
        }
        if matrix[pivot][column].abs() < 1e-10 {
            return 0.0;
        }
        if pivot != column {
            matrix.swap(pivot, column);
            determinant = -determinant;
        }
        let divisor = matrix[column][column];
        determinant *= divisor;
        for value in &mut matrix[column][column + 1..size] {
            *value /= divisor;
        }
        let pivot_row = matrix[column];
        for row in &mut matrix[column + 1..] {
            let factor = row[column];
            for index in column + 1..size {
                row[index] -= factor * pivot_row[index];
            }
        }
    }
    determinant
}
