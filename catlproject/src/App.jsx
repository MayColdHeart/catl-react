import React, { useState, useEffect, useRef } from 'react';
import './style.css'; 

export default function GeradorAtendimento() {
  const [activeTab, setActiveTab] = useState('aba1');
  const [formData, setFormData] = useState({});
  const [resultado, setResultado] = useState('');
  const [copiado, setCopiado] = useState(false);
  
  const tabsRef = useRef(null);

  useEffect(() => {
    const tabsElement = tabsRef.current;
    if (!tabsElement) return;

    const handleWheel = (e) => {
      e.preventDefault(); 

      setActiveTab((prevTab) => {
        const abas = ['aba1', 'aba2', 'aba3', 'aba4', 'aba5', 'aba6', 'aba7'];
        const indexAtual = abas.indexOf(prevTab);

        if (e.deltaY > 0 && indexAtual < abas.length - 1) {
          return abas[indexAtual + 1];
        } else if (e.deltaY < 0 && indexAtual > 0) {
          return abas[indexAtual - 1];
        }
        
        return prevTab;
      });
    };

    tabsElement.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      tabsElement.removeEventListener('wheel', handleWheel);
    };
  }, []);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const getValue = (key) => formData[key] || '';

  const formatarLinha = (rotulo, valor) => {
    const texto = (valor || '').trim();
    return texto ? `${rotulo}: ${texto}\n` : '';
  };

  useEffect(() => {
    if (tabsRef.current) {
      const activeBtn = tabsRef.current.querySelector('button.active');
      if (activeBtn) {
        activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }, [activeTab]);

  const limparAbaAtual = () => {
    const prefix = activeTab.replace('aba', 'a') + '_';
    
    setFormData(prev => {
      const newData = { ...prev };
      Object.keys(newData).forEach(key => {
        if (key.startsWith(prefix)) {
          newData[key] = '';
        }
      });
      return newData;
    });
  };

  const CAMPOS_EXTRA_POR_ABA = {
    3: ['orgao', 'unidade', 'local', 'item_config'],
    4: ['orgao', 'unidade', 'local'],
    5: ['orgao', 'unidade', 'local', 'item_config'],
    6: ['orgao', 'unidade', 'local', 'item_config'],
  };

  const puxarDadosGerais = (abaDestino, origemAba) => {
    const prefixoOrigem = origemAba === 1 ? 'a1_' : 'a2_';
    const prefixoDestino = `a${abaDestino}_`;
    
    const updates = {};
    updates[`${prefixoDestino}chamado`] = getValue(`${prefixoOrigem}chamado`);

    if (abaDestino === 7) {
      updates['a7_computador'] = getValue('a2_eq_instalado');
      setFormData(prev => ({ ...prev, ...updates }));
      return;
    }

    updates[`${prefixoDestino}solicitante`] = getValue(`${prefixoOrigem}solicitante`);
    updates[`${prefixoDestino}ramal`] = getValue(`${prefixoOrigem}ramal`);

    (CAMPOS_EXTRA_POR_ABA[abaDestino] || []).forEach((campo) => {
      updates[`${prefixoDestino}${campo}`] = getValue(`${prefixoOrigem}${campo}`);
    });

    if (abaDestino === 3) {
      updates['a3_eq_instalado'] = getValue(`${prefixoOrigem}eq_instalado`);
      updates['a3_eq_desinstalado'] = getValue(`${prefixoOrigem}eq_desinstalado`);
    } else if (abaDestino === 4) {
      updates['a4_eq_recolhido'] = getValue(`${prefixoOrigem}eq_desinstalado`);
      updates['a4_eq_instalado'] = getValue(`${prefixoOrigem}eq_instalado`);
    }

    setFormData(prev => ({ ...prev, ...updates }));
  };

  const puxarDadosPara = (tipo, origemAba) => {
    const prefixoOrigem = origemAba === 1 ? 'a1_' : 'a2_';
    const updates = {
      [`a3_orgao_${tipo}`]: getValue(`${prefixoOrigem}orgao`),
      [`a3_unidade_${tipo}`]: getValue(`${prefixoOrigem}unidade`),
      [`a3_local_${tipo}`]: getValue(`${prefixoOrigem}local`)
    };
    setFormData(prev => ({ ...prev, ...updates }));
  };

  const inverterOrigemDestino = () => {
    setFormData(prev => ({
      ...prev,
      a3_orgao_origem: getValue('a3_orgao_destino'),
      a3_unidade_origem: getValue('a3_unidade_destino'),
      a3_local_origem: getValue('a3_local_destino'),
      a3_orgao_destino: getValue('a3_orgao_origem'),
      a3_unidade_destino: getValue('a3_unidade_origem'),
      a3_local_destino: getValue('a3_local_origem'),
    }));
  };

  const inserirSaequi = (tipo) => {
    const DADOS_SAEQUI = {
      orgao: 'SF - OSE - DGER - PRDSTI - COATEN - SAEQUI - SEAEQ',
      unidade: 'SETOR DE ARMAZENAMENTO DE EQUIPAMENTOS DA SAEQUI (GALPÃO)',
      local: 'BLOCO 16 - GALPÃO I',
    };
    setFormData(prev => ({
      ...prev,
      [`a3_orgao_${tipo}`]: DADOS_SAEQUI.orgao,
      [`a3_unidade_${tipo}`]: DADOS_SAEQUI.unidade,
      [`a3_local_${tipo}`]: DADOS_SAEQUI.local
    }));
  };

  useEffect(() => {
    let saida = '';

    if (activeTab === 'aba1') {
      saida += formatarLinha('Referente ao chamado', getValue('a1_chamado'));
      saida += '\n\n';
      saida += formatarLinha('Item de configuração', getValue('a1_item_config'));
      saida += '\n';
      saida += formatarLinha('Órgão', getValue('a1_orgao'));
      saida += formatarLinha('Unidade administrativa', getValue('a1_unidade'));
      saida += formatarLinha('Localização do equipamento', getValue('a1_local'));
      saida += '\n';
      saida += formatarLinha('Solicitante', getValue('a1_solicitante'));
      saida += formatarLinha('Aceite', getValue('a1_aceite'));
      saida += formatarLinha('Ramal', getValue('a1_ramal'));
    } 
    else if (activeTab === 'aba2') {
      saida += formatarLinha('Referente ao chamado', getValue('a2_chamado'));
      saida += '\n';
      saida += formatarLinha('Equipamento Instalado', getValue('a2_eq_instalado'));
      saida += formatarLinha('Equipamento Desinstalado', getValue('a2_eq_desinstalado'));
      saida += formatarLinha('Item de configuração', getValue('a2_item_config'));
      saida += '\n';
      saida += formatarLinha('Órgão', getValue('a2_orgao'));
      saida += formatarLinha('Unidade administrativa', getValue('a2_unidade'));
      saida += formatarLinha('Localização do equipamento', getValue('a2_local'));
      saida += '\n';
      saida += formatarLinha('Solicitante', getValue('a2_solicitante'));
      saida += formatarLinha('Aceite', getValue('a2_aceite'));
      saida += formatarLinha('Ramal', getValue('a2_ramal'));
    }
    else if (activeTab === 'aba3') {
      saida += formatarLinha('Referente ao chamado', getValue('a3_chamado'));
      saida += '\nSolicito a atualização cadastral do equipamento: \n\n';
      saida += formatarLinha('Equipamento Instalado', getValue('a3_eq_instalado'));
      saida += formatarLinha('Equipamento Desinstalado', getValue('a3_eq_desinstalado'));
      saida += formatarLinha('Item de configuração', getValue('a3_item_config'));
      saida += '\n';
      saida += formatarLinha('Órgão de Origem', getValue('a3_orgao_origem'));
      saida += formatarLinha('Unidade administrativa', getValue('a3_unidade_origem'));
      saida += formatarLinha('Localização de Origem do equipamento', getValue('a3_local_origem'));
      saida += '\n';
      saida += formatarLinha('Órgão de destino', getValue('a3_orgao_destino'));
      saida += formatarLinha('Unidade administrativa', getValue('a3_unidade_destino'));
      saida += formatarLinha('Localização de destino do equipamento', getValue('a3_local_destino'));
      saida += '\n';
      saida += formatarLinha('Solicitante', getValue('a3_solicitante'));
      saida += formatarLinha('Ramal', getValue('a3_ramal'));
    }
    else if (activeTab === 'aba4') {
      saida += formatarLinha('Referente ao chamado', getValue('a4_chamado'));
      saida += '\nCliente solicita o backup de dados da estação de trabalho\n\n';
      saida += formatarLinha('Equipamento Recolhido', getValue('a4_eq_recolhido'));
      saida += formatarLinha('Equipamento Instalado', getValue('a4_eq_instalado'));
      saida += '\n';
      saida += formatarLinha('Órgão', getValue('a4_orgao'));
      saida += formatarLinha('Unidade administrativa', getValue('a4_unidade'));
      saida += formatarLinha('Localização do equipamento', getValue('a4_local'));
      saida += '\n';
      saida += formatarLinha('Solicitante', getValue('a4_solicitante'));
      saida += formatarLinha('Ramal', getValue('a4_ramal'));
    }
    else if (activeTab === 'aba5') {
      const periferico = getValue('a5_periferico') || 'mouse';
      saida += formatarLinha('Referente ao chamado', getValue('a5_chamado'));
      saida += `\nSolicito um ${periferico} para dar continuidade ao atendimento\n\n`;
      saida += formatarLinha('Item de Configuração', getValue('a5_item_config'));
      saida += '\n';
      saida += formatarLinha('Órgão', getValue('a5_orgao'));
      saida += formatarLinha('Unidade administrativa', getValue('a5_unidade'));
      saida += formatarLinha('Localização do equipamento', getValue('a5_local'));
      saida += '\n';
      saida += formatarLinha('Solicitante', getValue('a5_solicitante'));
      saida += formatarLinha('Ramal', getValue('a5_ramal'));
    }
    else if (activeTab === 'aba6') {
      saida += formatarLinha('Referente ao chamado', getValue('a6_chamado'));
      saida += '\nSolicitação de abertura de ponto de rede\n\n';
      saida += formatarLinha('Item de configuração', getValue('a6_item_config'));
      saida += '\n';
      saida += formatarLinha('Órgão', getValue('a6_orgao'));
      saida += formatarLinha('Unidade administrativa', getValue('a6_unidade'));
      saida += formatarLinha('Localização do equipamento', getValue('a6_local'));
      saida += '\n';
      saida += formatarLinha('Solicitante', getValue('a6_solicitante'));
      saida += formatarLinha('Ramal', getValue('a6_ramal'));
    }
    else if (activeTab === 'aba7') {
      const computador = getValue('a7_computador').trim();
      saida += formatarLinha('Referente ao chamado', getValue('a7_chamado'));
      saida += `\nSolicito a limpeza do registro de DNS do computador ${computador}\n\n`;
      saida += '\nObs: Atendimento realizado por via Teams.';
    }

    setResultado(saida.trim());
  }, [formData, activeTab]); 

  const copiarTexto = async () => {
    if (!resultado) return;
    try {
      await navigator.clipboard.writeText(resultado);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch (erro) {
      console.error('Erro ao copiar o texto:', erro);
    }
  };

  return (
    <div className="container">
      <h2>Gerador de Registro de Atendimento</h2>

      {/* Abas com Ref e Scroll */}
      <div className="tabs" ref={tabsRef} style={{ overflowX: 'auto', display: 'flex', whiteSpace: 'nowrap' }}>
        <button className={`tab-btn ${activeTab === 'aba1' ? 'active' : ''}`} onClick={() => setActiveTab('aba1')}>Aba 1 - Normal</button>
        <button className={`tab-btn ${activeTab === 'aba2' ? 'active' : ''}`} onClick={() => setActiveTab('aba2')}>Aba 2 - Substituição</button>
        <button className={`tab-btn ${activeTab === 'aba3' ? 'active' : ''}`} onClick={() => setActiveTab('aba3')}>Aba 3 - Cadastro</button>
        <button className={`tab-btn ${activeTab === 'aba4' ? 'active' : ''}`} onClick={() => setActiveTab('aba4')}>Aba 4 - Backup</button>
        <button className={`tab-btn ${activeTab === 'aba5' ? 'active' : ''}`} onClick={() => setActiveTab('aba5')}>Aba 5 - Periféricos</button>
        <button className={`tab-btn ${activeTab === 'aba6' ? 'active' : ''}`} onClick={() => setActiveTab('aba6')}>Aba 6 - Ponto de Rede</button>
        <button className={`tab-btn ${activeTab === 'aba7' ? 'active' : ''}`} onClick={() => setActiveTab('aba7')}>Aba 7 - Limpeza DNS</button>
      </div>

      {/* Botão Global de Limpar Aba */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', margin: '15px 0' }}>
        <button onClick={limparAbaAtual} style={{ background: '#dc3545', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
          Apagar Tudo (Aba Atual)
        </button>
      </div>

      {/* ABA 1 */}
      {activeTab === 'aba1' && (
        <div className="tab-content active">
          <div className="form-grid">
            <div className="form-group full-width"><label>Chamado referente:</label><input type="text" name="a1_chamado" value={getValue('a1_chamado')} onChange={handleChange} /></div>
            <div className="form-group full-width"><label>Item de configuração:</label><input type="text" name="a1_item_config" value={getValue('a1_item_config')} onChange={handleChange} /></div>
            <div className="form-group"><label>Órgão:</label><input type="text" name="a1_orgao" value={getValue('a1_orgao')} onChange={handleChange} /></div>
            <div className="form-group"><label>Unidade administrativa:</label><input type="text" name="a1_unidade" value={getValue('a1_unidade')} onChange={handleChange} /></div>
            <div className="form-group"><label>Localização do equipamento:</label><input type="text" name="a1_local" value={getValue('a1_local')} onChange={handleChange} /></div>
            <div className="form-group"><label>Solicitante:</label><input type="text" name="a1_solicitante" value={getValue('a1_solicitante')} onChange={handleChange} /></div>
            <div className="form-group"><label>Aceite:</label><input type="text" name="a1_aceite" value={getValue('a1_aceite')} onChange={handleChange} /></div>
            <div className="form-group"><label>Ramal:</label><input type="text" name="a1_ramal" value={getValue('a1_ramal')} onChange={handleChange} /></div>
          </div>
        </div>
      )}

      {/* ABA 2 */}
      {activeTab === 'aba2' && (
        <div className="tab-content active">
          <div className="form-grid">
            <div className="form-group full-width"><label>Chamado referente:</label><input type="text" name="a2_chamado" value={getValue('a2_chamado')} onChange={handleChange} /></div>
            <div className="form-group"><label>Equipamento Instalado:</label><input type="text" name="a2_eq_instalado" value={getValue('a2_eq_instalado')} onChange={handleChange} /></div>
            <div className="form-group"><label>Equipamento Desinstalado:</label><input type="text" name="a2_eq_desinstalado" value={getValue('a2_eq_desinstalado')} onChange={handleChange} /></div>
            <div className="form-group full-width"><label>Item de configuração:</label><input type="text" name="a2_item_config" value={getValue('a2_item_config')} onChange={handleChange} /></div>
            <div className="form-group"><label>Órgão:</label><input type="text" name="a2_orgao" value={getValue('a2_orgao')} onChange={handleChange} /></div>
            <div className="form-group"><label>Unidade administrativa:</label><input type="text" name="a2_unidade" value={getValue('a2_unidade')} onChange={handleChange} /></div>
            <div className="form-group"><label>Localização do equipamento:</label><input type="text" name="a2_local" value={getValue('a2_local')} onChange={handleChange} /></div>
            <div className="form-group"><label>Solicitante:</label><input type="text" name="a2_solicitante" value={getValue('a2_solicitante')} onChange={handleChange} /></div>
            <div className="form-group"><label>Aceite:</label><input type="text" name="a2_aceite" value={getValue('a2_aceite')} onChange={handleChange} /></div>
            <div className="form-group"><label>Ramal:</label><input type="text" name="a2_ramal" value={getValue('a2_ramal')} onChange={handleChange} /></div>
          </div>
        </div>
      )}

      {/* ABA 3 */}
      {activeTab === 'aba3' && (
        <div className="tab-content active">
          <div className="form-grid">
            <div className="section-title first">
              <span>Dados Básicos</span>
              <div>
                <button className="btn-copy-src" onClick={() => puxarDadosGerais(3, 1)}>Puxar da Aba 1</button>
                <button className="btn-copy-src" onClick={() => puxarDadosGerais(3, 2)}>Puxar da Aba 2</button>
              </div>
            </div>
            <div className="form-group full-width"><label>Chamado referente:</label><input type="text" name="a3_chamado" value={getValue('a3_chamado')} onChange={handleChange} /></div>
            <div className="form-group"><label>Equipamento Instalado:</label><input type="text" name="a3_eq_instalado" value={getValue('a3_eq_instalado')} onChange={handleChange} /></div>
            <div className="form-group"><label>Equipamento Desinstalado:</label><input type="text" name="a3_eq_desinstalado" value={getValue('a3_eq_desinstalado')} onChange={handleChange} /></div>
            <div className="form-group full-width"><label>Item de configuração:</label><input type="text" name="a3_item_config" value={getValue('a3_item_config')} onChange={handleChange} /></div>

            <div className="section-title">
              <span>Dados de Origem</span>
              <div>
                <button className="btn-copy-src btn-saequi" onClick={() => inserirSaequi('origem')}>Inserir Padrão SAEQUI</button>
                <button className="btn-copy-src" onClick={() => puxarDadosPara('origem', 1)}>Puxar da Aba 1</button>
                <button className="btn-copy-src" onClick={() => puxarDadosPara('origem', 2)}>Puxar da Aba 2</button>
              </div>
            </div>
            <div className="form-group"><label>Órgão de Origem:</label><input type="text" name="a3_orgao_origem" value={getValue('a3_orgao_origem')} onChange={handleChange} /></div>
            <div className="form-group"><label>Unidade administrativa:</label><input type="text" name="a3_unidade_origem" value={getValue('a3_unidade_origem')} onChange={handleChange} /></div>
            <div className="form-group"><label>Localização de Origem:</label><input type="text" name="a3_local_origem" value={getValue('a3_local_origem')} onChange={handleChange} /></div>

            <div className="full-width" style={{ textAlign: 'center' }}>
              <button className="btn-invert" onClick={inverterOrigemDestino}>↑↓ Inverter Origem e Destino</button>
            </div>

            <div className="section-title">
              <span>Dados de Destino</span>
              <div>
                <button className="btn-copy-src btn-saequi" onClick={() => inserirSaequi('destino')}>Inserir Padrão SAEQUI</button>
                <button className="btn-copy-src" onClick={() => puxarDadosPara('destino', 1)}>Puxar da Aba 1</button>
                <button className="btn-copy-src" onClick={() => puxarDadosPara('destino', 2)}>Puxar da Aba 2</button>
              </div>
            </div>
            <div className="form-group"><label>Órgão de Destino:</label><input type="text" name="a3_orgao_destino" value={getValue('a3_orgao_destino')} onChange={handleChange} /></div>
            <div className="form-group"><label>Unidade administrativa:</label><input type="text" name="a3_unidade_destino" value={getValue('a3_unidade_destino')} onChange={handleChange} /></div>
            <div className="form-group"><label>Localização de Destino:</label><input type="text" name="a3_local_destino" value={getValue('a3_local_destino')} onChange={handleChange} /></div>

            <div className="section-title"><span>Contato</span></div>
            <div className="form-group"><label>Solicitante:</label><input type="text" name="a3_solicitante" value={getValue('a3_solicitante')} onChange={handleChange} /></div>
            <div className="form-group"><label>Ramal:</label><input type="text" name="a3_ramal" value={getValue('a3_ramal')} onChange={handleChange} /></div>
          </div>
        </div>
      )}

      {/* ABA 4 */}
      {activeTab === 'aba4' && (
        <div className="tab-content active">
          <div className="form-grid">
            <div className="section-title first">
              <span>Dados do Backup</span>
              <div>
                <button className="btn-copy-src" onClick={() => puxarDadosGerais(4, 1)}>Puxar da Aba 1</button>
                <button className="btn-copy-src" onClick={() => puxarDadosGerais(4, 2)}>Puxar da Aba 2</button>
              </div>
            </div>
            <div className="form-group full-width"><label>Chamado referente:</label><input type="text" name="a4_chamado" value={getValue('a4_chamado')} onChange={handleChange} /></div>
            <div className="form-group"><label>Equipamento Recolhido:</label><input type="text" name="a4_eq_recolhido" value={getValue('a4_eq_recolhido')} onChange={handleChange} /></div>
            <div className="form-group"><label>Equipamento Instalado:</label><input type="text" name="a4_eq_instalado" value={getValue('a4_eq_instalado')} onChange={handleChange} /></div>
            <div className="form-group"><label>Órgão:</label><input type="text" name="a4_orgao" value={getValue('a4_orgao')} onChange={handleChange} /></div>
            <div className="form-group"><label>Unidade administrativa:</label><input type="text" name="a4_unidade" value={getValue('a4_unidade')} onChange={handleChange} /></div>
            <div className="form-group"><label>Localização do equipamento:</label><input type="text" name="a4_local" value={getValue('a4_local')} onChange={handleChange} /></div>
            <div className="form-group"><label>Solicitante:</label><input type="text" name="a4_solicitante" value={getValue('a4_solicitante')} onChange={handleChange} /></div>
            <div className="form-group"><label>Ramal:</label><input type="text" name="a4_ramal" value={getValue('a4_ramal')} onChange={handleChange} /></div>
          </div>
        </div>
      )}

      {/* ABA 5 */}
      {activeTab === 'aba5' && (
        <div className="tab-content active">
          <div className="form-grid">
            <div className="section-title first">
              <span>Solicitação de Periféricos</span>
              <div>
                <button className="btn-copy-src" onClick={() => puxarDadosGerais(5, 1)}>Puxar da Aba 1</button>
                <button className="btn-copy-src" onClick={() => puxarDadosGerais(5, 2)}>Puxar da Aba 2</button>
              </div>
            </div>
            <div className="form-group full-width"><label>Chamado referente:</label><input type="text" name="a5_chamado" value={getValue('a5_chamado')} onChange={handleChange} /></div>
            <div className="form-group full-width">
              <label>Selecione o Periférico:</label>
              <select name="a5_periferico" value={getValue('a5_periferico') || 'mouse'} onChange={handleChange}>
                <option value="mouse">Mouse</option>
                <option value="teclado">Teclado</option>
                <option value="mousepad">Mousepad</option>
              </select>
            </div>
            <div className="form-group full-width"><label>Item de configuração:</label><input type="text" name="a5_item_config" value={getValue('a5_item_config')} onChange={handleChange} /></div>
            <div className="form-group"><label>Órgão:</label><input type="text" name="a5_orgao" value={getValue('a5_orgao')} onChange={handleChange} /></div>
            <div className="form-group"><label>Unidade administrativa:</label><input type="text" name="a5_unidade" value={getValue('a5_unidade')} onChange={handleChange} /></div>
            <div className="form-group"><label>Localização do equipamento:</label><input type="text" name="a5_local" value={getValue('a5_local')} onChange={handleChange} /></div>
            <div className="form-group"><label>Solicitante:</label><input type="text" name="a5_solicitante" value={getValue('a5_solicitante')} onChange={handleChange} /></div>
            <div className="form-group"><label>Ramal:</label><input type="text" name="a5_ramal" value={getValue('a5_ramal')} onChange={handleChange} /></div>
          </div>
        </div>
      )}

      {/* ABA 6 */}
      {activeTab === 'aba6' && (
        <div className="tab-content active">
          <div className="form-grid">
            <div className="section-title first">
              <span>Abertura de Ponto de Rede</span>
              <div>
                <button className="btn-copy-src" onClick={() => puxarDadosGerais(6, 1)}>Puxar da Aba 1</button>
                <button className="btn-copy-src" onClick={() => puxarDadosGerais(6, 2)}>Puxar da Aba 2</button>
              </div>
            </div>
            <div className="form-group full-width"><label>Chamado referente:</label><input type="text" name="a6_chamado" value={getValue('a6_chamado')} onChange={handleChange} /></div>
            <div className="form-group full-width"><label>Item de configuração:</label><input type="text" name="a6_item_config" value={getValue('a6_item_config')} onChange={handleChange} /></div>
            <div className="form-group"><label>Órgão:</label><input type="text" name="a6_orgao" value={getValue('a6_orgao')} onChange={handleChange} /></div>
            <div className="form-group"><label>Unidade administrativa:</label><input type="text" name="a6_unidade" value={getValue('a6_unidade')} onChange={handleChange} /></div>
            <div className="form-group"><label>Localização do equipamento/ponto:</label><input type="text" name="a6_local" value={getValue('a6_local')} onChange={handleChange} /></div>
            <div className="form-group"><label>Solicitante:</label><input type="text" name="a6_solicitante" value={getValue('a6_solicitante')} onChange={handleChange} /></div>
            <div className="form-group"><label>Ramal:</label><input type="text" name="a6_ramal" value={getValue('a6_ramal')} onChange={handleChange} /></div>
          </div>
        </div>
      )}

      {/* ABA 7 */}
      {activeTab === 'aba7' && (
        <div className="tab-content active">
          <div className="form-grid">
            <div className="section-title first">
              <span>Limpeza de Registro de DNS</span>
              <div>
                <button className="btn-copy-src" onClick={() => puxarDadosGerais(7, 1)}>Puxar da Aba 1</button>
                <button className="btn-copy-src" onClick={() => puxarDadosGerais(7, 2)}>Puxar da Aba 2</button>
              </div>
            </div>
            <div className="form-group full-width"><label>Chamado referente:</label><input type="text" name="a7_chamado" value={getValue('a7_chamado')} onChange={handleChange} /></div>
            <div className="form-group full-width">
              <label>Computador / Equipamento Instalado (Aba 2):</label>
              <input type="text" name="a7_computador" placeholder="Puxado da Aba 2 (ou digite manualmente)" value={getValue('a7_computador')} onChange={handleChange} />
            </div>
          </div>
        </div>
      )}

      {/* Resultado */}
      <div className="result-area">
        <label><strong>Resultado (Campos vazios são omitidos automaticamente):</strong></label>
        <textarea value={resultado} onChange={(e) => setResultado(e.target.value)} placeholder="O texto será gerado aqui..."></textarea>
        <button className="btn-copy-text" onClick={copiarTexto}>
          {copiado ? 'Texto Copiado!' : 'Copiar para Área de Transferência'}
        </button>
        <div style={{ clear: 'both' }}></div>
      </div>
    </div>
  );
}