import { getScene } from '../scenes/registry';

const getTouchPoint = (event) => {
  const touch = event.touches && event.touches[0] ? event.touches[0] : event.changedTouches[0];

  return {
    x: touch.clientX,
    y: touch.clientY,
  };
};

const preventDefault = (event) => {
  if (event && event.preventDefault) {
    event.preventDefault();
  }
};

const dispatchTouch = (state, layout, point, type) => {
  const scene = getScene(state.scene);

  return scene.handleTouch(state, layout, point, type);
};

export const bindTouchInput = ({ state, getLayout }) => {
  wx.onTouchStart((event) => {
    preventDefault(event);
    dispatchTouch(state, getLayout(), getTouchPoint(event), 'start');
  });

  wx.onTouchMove((event) => {
    preventDefault(event);
    dispatchTouch(state, getLayout(), getTouchPoint(event), 'move');
  });

  wx.onTouchEnd((event) => {
    preventDefault(event);
    dispatchTouch(state, getLayout(), getTouchPoint(event), 'end');
  });

  wx.onTouchCancel(() => {
    dispatchTouch(state, getLayout(), null, 'cancel');
  });
};