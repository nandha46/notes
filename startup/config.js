import config from 'config';

/**
 * Verify required configuration values are present before starting the server.
 */
export default function () {
    if (!config.get('jwt_private_key')) {
        throw new Error('FATAL ERROR: notes_jwt_private_key is not defined.');
    }
}
