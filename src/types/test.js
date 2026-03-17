// 我在测试
//这是我的第二行，人工3行
//在下面写一个整数相加的函数

/**
 * 整数相加
 * @param {number} a - 整数 a
 * @param {number} b - 整数 b
 * @returns {number} 两数之和
 */
function add(a, b) {
  const x = Math.trunc(Number(a));
  const y = Math.trunc(Number(b));
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    throw new TypeError('参数必须为有效数字');
  }
  return x + y;
}

/**
 * 整数相减
 * @param {number} a - 被减数
 * @param {number} b - 减数
 * @returns {number} 两数之差
 */
function subtract(a, b) {
  const x = Math.trunc(Number(a));
  const y = Math.trunc(Number(b));
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    throw new TypeError('参数必须为有效数字');
  }
  return x - y;
}
