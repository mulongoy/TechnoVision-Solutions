
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function CameraScreen() {
  const cameraRef = useRef<CameraView>(null);

  const [permission, requestPermission] = useCameraPermissions();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [cameraReady, setCameraReady] = useState(false);
  const [chargement, setChargement] = useState(false);

  async function prendrePhoto() {
    if (!cameraRef.current || !cameraReady) {
      return;
    }

    try {
      setChargement(true);

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
      });

      if (photo?.uri) {
        setPhotoUri(photo.uri);
      }
    } catch (error) {
      console.error('Erreur de capture :', error);
      Alert.alert('Erreur', 'Impossible de prendre la photo.');
    } finally {
      setChargement(false);
    }
  }

  function reprendrePhoto() {
    setPhotoUri(null);
    setCameraReady(false);
  }

  function changerCamera() {
    setFacing((ancienne) =>
      ancienne === 'back' ? 'front' : 'back'
    );
    setCameraReady(false);
  }

  if (!permission) {
    return (
      <View style={styles.chargementPage}>
        <ActivityIndicator size="large" color="#2878C8" />
        <Text style={styles.texteChargement}>
          Vérification de la caméra...
        </Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionPage}>
        <Text style={styles.iconePermission}>📷</Text>

        <Text style={styles.titrePermission}>
          Autorisation de la caméra
        </Text>

        <Text style={styles.descriptionPermission}>
          TechnoVision Solutions a besoin d'accéder à votre caméra
          pour photographier les équipements et les interventions.
        </Text>

        <TouchableOpacity
          style={styles.boutonPrincipal}
          onPress={requestPermission}
        >
          <Text style={styles.texteBouton}>
            Autoriser la caméra
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contenu}
    >
      <Text style={styles.surtitre}>
        TECHNOVISION SOLUTIONS
      </Text>

      <Text style={styles.titre}>
        Caméra
      </Text>

      <Text style={styles.description}>
        Photographiez les équipements informatiques et les
        interventions pour faciliter leur suivi.
      </Text>

      <View style={styles.carte}>
        <View style={styles.enteteCarte}>
          <View style={styles.iconeCarte}>
            <Text style={styles.iconeTexte}>📷</Text>
          </View>

          <View style={styles.infosCarte}>
            <Text style={styles.titreCarte}>
              {photoUri ? 'Photo capturée' : 'Appareil photo'}
            </Text>

            <Text style={styles.sousTitreCarte}>
              {photoUri
                ? 'Aperçu de votre photographie'
                : 'Caméra prête à être utilisée'}
            </Text>
          </View>
        </View>

        {photoUri ? (
          <View>
            <Image
              source={{ uri: photoUri }}
              style={styles.apercu}
              resizeMode="cover"
            />

            <Text style={styles.messagePhoto}>
              Photo capturée avec succès.
            </Text>

            <TouchableOpacity
              style={styles.boutonPrincipal}
              onPress={reprendrePhoto}
            >
              <Text style={styles.texteBouton}>
                Reprendre une photo
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <CameraView
              ref={cameraRef}
              style={styles.camera}
              facing={facing}
              onCameraReady={() => setCameraReady(true)}
            />

            <TouchableOpacity
              style={styles.boutonSecondaire}
              onPress={changerCamera}
              disabled={chargement}
            >
              <Text style={styles.texteSecondaire}>
                ↻ Changer de caméra
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.boutonPrincipal,
                (!cameraReady || chargement) &&
                  styles.boutonDesactive,
              ]}
              onPress={prendrePhoto}
              disabled={!cameraReady || chargement}
            >
              {chargement ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.texteBouton}>
                  {cameraReady
                    ? '● PRENDRE UNE PHOTO'
                    : 'Préparation de la caméra...'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.note}>
        <Text style={styles.noteTitre}>
          Utilisation de la caméra
        </Text>

        <Text style={styles.noteTexte}>
          Cette fonctionnalité permet de capturer des images
          des équipements et des interventions afin de faciliter
          leur identification et leur suivi.
        </Text>
      </View>

      <Text style={styles.piedPage}>
        TECHNOVISION SOLUTIONS • GESTION INFORMATIQUE
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F6FA',
  },
  contenu: {
    padding: 18,
    paddingBottom: 35,
  },
  surtitre: {
    color: '#2878C8',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 7,
  },
  titre: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#102D4F',
    marginBottom: 8,
  },
  description: {
    color: '#66768A',
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 22,
  },
  carte: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5EAF0',
    elevation: 2,
  },
  enteteCarte: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  iconeCarte: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: '#E8F2FC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconeTexte: {
    fontSize: 23,
  },
  infosCarte: {
    flex: 1,
  },
  titreCarte: {
    color: '#102D4F',
    fontSize: 16,
    fontWeight: 'bold',
  },
  sousTitreCarte: {
    color: '#7A8796',
    fontSize: 12,
    marginTop: 4,
  },
  camera: {
    width: '100%',
    height: 400,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#102D4F',
  },
  apercu: {
    width: '100%',
    height: 400,
    borderRadius: 12,
    backgroundColor: '#E5EAF0',
  },
  boutonPrincipal: {
    backgroundColor: '#102D4F',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 16,
  },
  boutonDesactive: {
    opacity: 0.6,
  },
  texteBouton: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  boutonSecondaire: {
    backgroundColor: '#E8F2FC',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  texteSecondaire: {
    color: '#2878C8',
    fontWeight: 'bold',
  },
  messagePhoto: {
    color: '#16803C',
    fontWeight: 'bold',
    marginTop: 14,
    textAlign: 'center',
  },
  note: {
    backgroundColor: '#E8F2FC',
    borderRadius: 12,
    padding: 15,
    marginTop: 20,
  },
  noteTitre: {
    color: '#102D4F',
    fontWeight: 'bold',
    marginBottom: 7,
  },
  noteTexte: {
    color: '#52647A',
    fontSize: 12,
    lineHeight: 19,
  },
  piedPage: {
    color: '#9AA6B2',
    fontSize: 9,
    textAlign: 'center',
    marginTop: 25,
    letterSpacing: 0.7,
  },
  chargementPage: {
    flex: 1,
    backgroundColor: '#F3F6FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  texteChargement: {
    color: '#52647A',
    marginTop: 12,
  },
  permissionPage: {
    flex: 1,
    backgroundColor: '#F3F6FA',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  iconePermission: {
    fontSize: 55,
    marginBottom: 18,
  },
  titrePermission: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#102D4F',
    textAlign: 'center',
    marginBottom: 12,
  },
  descriptionPermission: {
    color: '#66768A',
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },
});
