import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import PopupProvider from 'common/components/PopupProvider';
import GameConnectionContext from 'modules/connection/contexts/GameConnectionContext';
import GameConnection from 'modules/connection/controllers/GameConnection';
import RootPage from 'modules/root/pages/RootPage';
import {
  ROOT_ELEMENT_ID,
  SECURE_PAGE_PROTOCOL,
  SERVER_PATH,
  SocketProtocol,
} from './constants';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/motion.css';

const root = document.getElementById(ROOT_ELEMENT_ID);
if (!root) {
  throw new Error('index.html has no #root element');
}

const { protocol, host } = window.location;
const socketProtocol =
  protocol === SECURE_PAGE_PROTOCOL
    ? SocketProtocol.Secure
    : SocketProtocol.Plain;
const connection = new GameConnection(
  `${socketProtocol}://${host}${SERVER_PATH}`,
);
connection.start();

createRoot(root).render(
  <StrictMode>
    <GameConnectionContext value={connection}>
      <PopupProvider>
        <RootPage />
      </PopupProvider>
    </GameConnectionContext>
  </StrictMode>,
);
