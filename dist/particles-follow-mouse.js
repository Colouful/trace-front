!(function () {
  // 创建canvas元素
  var canvas = document.createElement("canvas");
  var ctx = canvas.getContext("2d");

  // 获取script标签属性
  function getAttr() {
    var scripts = document.getElementsByTagName("script");
    var len = scripts.length;
    var script = scripts[len - 1];

    return {
      z: script.getAttribute("zIndex") || -1,
      opacity: script.getAttribute("opacity") || 0.8,
      color: script.getAttribute("color") || "0,255,255", // 默认青色
      count: script.getAttribute("count") || 50,
      size: script.getAttribute("size") || 2,
      speed: script.getAttribute("speed") || 0.05,
    };
  }

  var attr = getAttr();

  // 设置canvas属性
  canvas.id = "particles-canvas";
  canvas.style.cssText =
    "position:fixed;top:0;left:0;z-index:" +
    attr.z +
    ";opacity:" +
    attr.opacity +
    ";pointer-events:none;";

  // 添加到body（确保DOM已加载）
  function appendCanvas() {
    if (document.body) {
      document.body.appendChild(canvas);
    } else {
      // 如果body还没加载，等待DOMContentLoaded事件
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", appendCanvas);
      } else {
        // 如果已经加载完成，使用setTimeout等待
        setTimeout(appendCanvas, 10);
      }
      return;
    }

    // 初始化窗口尺寸和动画
    initAnimation();
  }

  function initAnimation() {
    // 窗口尺寸
    var W = window.innerWidth || document.documentElement.clientWidth;
    var H = window.innerHeight || document.documentElement.clientHeight;

    canvas.width = W;
    canvas.height = H;

    // 窗口大小改变时更新
    window.addEventListener("resize", function () {
      W = canvas.width =
        window.innerWidth || document.documentElement.clientWidth;
      H = canvas.height =
        window.innerHeight || document.documentElement.clientHeight;
    });

    // 鼠标位置
    var mouse = {
      x: W / 2,
      y: H / 2,
    };

    // 跟踪鼠标位置
    window.addEventListener("mousemove", function (e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    // 鼠标离开窗口时，移动到中心
    window.addEventListener("mouseout", function () {
      mouse.x = W / 2;
      mouse.y = H / 2;
    });

    // 粒子类
    function Particle() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.size = Math.random() * attr.size + 1;
      this.speedX = (Math.random() - 0.5) * 2;
      this.speedY = (Math.random() - 0.5) * 2;
      this.targetX = this.x;
      this.targetY = this.y;
    }

    Particle.prototype.update = function () {
      // 计算到鼠标的距离
      var dx = mouse.x - this.x;
      var dy = mouse.y - this.y;
      var distance = Math.sqrt(dx * dx + dy * dy);

      // 如果距离较近，粒子会被推开
      if (distance < 100) {
        var angle = Math.atan2(dy, dx);
        this.targetX = this.x - Math.cos(angle) * 50;
        this.targetY = this.y - Math.sin(angle) * 50;
      } else {
        // 否则跟随鼠标
        this.targetX = mouse.x + (Math.random() - 0.5) * 50;
        this.targetY = mouse.y + (Math.random() - 0.5) * 50;
      }

      // 平滑移动到目标位置
      this.x += (this.targetX - this.x) * parseFloat(attr.speed);
      this.y += (this.targetY - this.y) * parseFloat(attr.speed);

      // 边界检测
      if (this.x < 0 || this.x > W) {
        this.x = Math.random() * W;
      }
      if (this.y < 0 || this.y > H) {
        this.y = Math.random() * H;
      }
    };

    Particle.prototype.draw = function () {
      ctx.fillStyle = "rgba(" + attr.color + ", 0.8)";
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();

      // 绘制连线
      var dx = mouse.x - this.x;
      var dy = mouse.y - this.y;
      var distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 150) {
        var opacity = ((150 - distance) / 150) * 0.3;
        ctx.strokeStyle = "rgba(" + attr.color + ", " + opacity + ")";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    };

    // 创建粒子数组
    var particles = [];
    for (var i = 0; i < attr.count; i++) {
      particles.push(new Particle());
    }

    // 动画循环
    function animate() {
      ctx.clearRect(0, 0, W, H);

      // 更新和绘制所有粒子
      for (var i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }

      // 在鼠标位置绘制一个亮点
      var gradient = ctx.createRadialGradient(
        mouse.x,
        mouse.y,
        0,
        mouse.x,
        mouse.y,
        50
      );
      gradient.addColorStop(0, "rgba(" + attr.color + ", 0.5)");
      gradient.addColorStop(1, "rgba(" + attr.color + ", 0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 50, 0, Math.PI * 2);
      ctx.fill();

      requestAnimationFrame(animate);
    }

    // 启动动画
    animate();
  }

  // 开始执行
  appendCanvas();
})();
